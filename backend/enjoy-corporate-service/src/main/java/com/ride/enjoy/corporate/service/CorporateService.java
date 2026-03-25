package com.ride.enjoy.corporate.service;

import com.ride.enjoy.corporate.dto.*;
import com.ride.enjoy.corporate.entity.*;
import com.ride.enjoy.corporate.entity.CorporateAccount.CorporateStatus;
import com.ride.enjoy.corporate.entity.CorporateEmployee.EmployeeStatus;
import com.ride.enjoy.corporate.entity.CorporateInvoice.InvoiceStatus;
import com.ride.enjoy.corporate.entity.CorporateRide.ApprovalStatus;
import com.ride.enjoy.corporate.exception.*;
import com.ride.enjoy.corporate.repository.*;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.*;
import java.time.format.TextStyle;
import java.util.*;

@Service
public class CorporateService {

    private static final BigDecimal TAX_RATE = new BigDecimal("0.18"); // 18% GST

    private final CorporateAccountRepository accountRepository;
    private final CorporateEmployeeRepository employeeRepository;
    private final CorporatePolicyRepository policyRepository;
    private final CorporateInvoiceRepository invoiceRepository;
    private final CorporateRideRepository rideRepository;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    public CorporateService(CorporateAccountRepository accountRepository,
                            CorporateEmployeeRepository employeeRepository,
                            CorporatePolicyRepository policyRepository,
                            CorporateInvoiceRepository invoiceRepository,
                            CorporateRideRepository rideRepository,
                            KafkaTemplate<String, Object> kafkaTemplate) {
        this.accountRepository = accountRepository;
        this.employeeRepository = employeeRepository;
        this.policyRepository = policyRepository;
        this.invoiceRepository = invoiceRepository;
        this.rideRepository = rideRepository;
        this.kafkaTemplate = kafkaTemplate;
    }

    // ============== Corporate Account Management ==============

    @Transactional
    public CorporateAccountResponse registerCorporate(RegisterCorporateRequest request) {
        // Check for duplicate GSTIN
        if (request.gstin() != null && accountRepository.existsByGstin(request.gstin())) {
            throw new IllegalArgumentException("Corporate account with this GSTIN already exists");
        }

        CorporateAccount account = new CorporateAccount();
        account.setCompanyName(request.companyName());
        account.setGstin(request.gstin());
        account.setBillingEmail(request.billingEmail());
        account.setBillingAddress(request.billingAddress());
        account.setContactPerson(request.contactPerson());
        account.setContactPhone(request.contactPhone());
        account.setCreditLimit(request.creditLimit() != null ? request.creditLimit() : BigDecimal.ZERO);
        account.setStatus(CorporateStatus.PENDING);

        CorporateAccount saved = accountRepository.save(account);

        // Create default policy
        createDefaultPolicy(saved.getId());

        // Publish event
        kafkaTemplate.send("corporate-events", "corporate.registered",
            Map.of("corporateId", saved.getId(), "companyName", saved.getCompanyName()));

        return CorporateAccountResponse.from(saved, 0, 0);
    }

    public CorporateAccountResponse getCorporate(Long corporateId) {
        CorporateAccount account = accountRepository.findById(corporateId)
            .orElseThrow(() -> new CorporateNotFoundException("Corporate account not found: " + corporateId));

        int totalEmployees = employeeRepository.countByCorporateIdAndStatus(corporateId, EmployeeStatus.ACTIVE)
            + employeeRepository.countByCorporateIdAndStatus(corporateId, EmployeeStatus.INACTIVE);
        int activeEmployees = employeeRepository.countByCorporateIdAndStatus(corporateId, EmployeeStatus.ACTIVE);

        return CorporateAccountResponse.from(account, totalEmployees, activeEmployees);
    }

    public List<CorporateAccountResponse> getAllCorporates() {
        return accountRepository.findAllByOrderByCreatedAtDesc().stream()
            .map(account -> {
                int total = employeeRepository.countByCorporateIdAndStatus(account.getId(), EmployeeStatus.ACTIVE)
                    + employeeRepository.countByCorporateIdAndStatus(account.getId(), EmployeeStatus.INACTIVE);
                int active = employeeRepository.countByCorporateIdAndStatus(account.getId(), EmployeeStatus.ACTIVE);
                return CorporateAccountResponse.from(account, total, active);
            })
            .toList();
    }

    @Transactional
    public CorporateAccountResponse approveCorporate(Long corporateId, Long approvedBy) {
        CorporateAccount account = accountRepository.findById(corporateId)
            .orElseThrow(() -> new CorporateNotFoundException("Corporate account not found: " + corporateId));

        if (account.getStatus() != CorporateStatus.PENDING) {
            throw new IllegalArgumentException("Only pending accounts can be approved");
        }

        account.setStatus(CorporateStatus.ACTIVE);
        account.setApprovedAt(LocalDateTime.now());
        account.setApprovedBy(approvedBy);

        CorporateAccount saved = accountRepository.save(account);

        kafkaTemplate.send("corporate-events", "corporate.approved",
            Map.of("corporateId", saved.getId(), "approvedBy", approvedBy));

        return CorporateAccountResponse.from(saved, 0, 0);
    }

    @Transactional
    public CorporateAccountResponse updateCorporateStatus(Long corporateId, CorporateStatus status) {
        CorporateAccount account = accountRepository.findById(corporateId)
            .orElseThrow(() -> new CorporateNotFoundException("Corporate account not found: " + corporateId));

        account.setStatus(status);
        CorporateAccount saved = accountRepository.save(account);

        int total = employeeRepository.countByCorporateIdAndStatus(corporateId, EmployeeStatus.ACTIVE)
            + employeeRepository.countByCorporateIdAndStatus(corporateId, EmployeeStatus.INACTIVE);
        int active = employeeRepository.countByCorporateIdAndStatus(corporateId, EmployeeStatus.ACTIVE);

        return CorporateAccountResponse.from(saved, total, active);
    }

    // ============== Employee Management ==============

    @Transactional
    public CorporateEmployeeResponse addEmployee(Long corporateId, AddEmployeeRequest request) {
        CorporateAccount account = accountRepository.findById(corporateId)
            .orElseThrow(() -> new CorporateNotFoundException("Corporate account not found: " + corporateId));

        if (account.getStatus() != CorporateStatus.ACTIVE) {
            throw new IllegalArgumentException("Cannot add employees to inactive corporate account");
        }

        // Check if user is already an employee
        if (employeeRepository.existsByUserIdAndCorporateId(request.userId(), corporateId)) {
            throw new IllegalArgumentException("User is already an employee of this corporate");
        }

        // Check if employee ID is unique within corporate
        if (employeeRepository.findByCorporateIdAndEmployeeId(corporateId, request.employeeId()).isPresent()) {
            throw new IllegalArgumentException("Employee ID already exists in this corporate");
        }

        CorporateEmployee employee = new CorporateEmployee();
        employee.setCorporateId(corporateId);
        employee.setUserId(request.userId());
        employee.setEmployeeId(request.employeeId());
        employee.setEmail(request.email());
        employee.setName(request.name());
        employee.setDepartment(request.department());
        employee.setDesignation(request.designation());
        employee.setMonthlyRideLimit(request.monthlyRideLimit() != null ? request.monthlyRideLimit() : BigDecimal.ZERO);
        employee.setStatus(EmployeeStatus.ACTIVE);

        CorporateEmployee saved = employeeRepository.save(employee);

        kafkaTemplate.send("corporate-events", "employee.added",
            Map.of("corporateId", corporateId, "userId", request.userId(), "employeeId", request.employeeId()));

        return CorporateEmployeeResponse.from(saved);
    }

    public List<CorporateEmployeeResponse> getEmployees(Long corporateId) {
        if (!accountRepository.existsById(corporateId)) {
            throw new CorporateNotFoundException("Corporate account not found: " + corporateId);
        }

        return employeeRepository.findByCorporateIdOrderByNameAsc(corporateId).stream()
            .map(CorporateEmployeeResponse::from)
            .toList();
    }

    public CorporateEmployeeResponse getEmployeeByUserId(Long userId) {
        CorporateEmployee employee = employeeRepository.findByUserIdAndStatus(userId, EmployeeStatus.ACTIVE)
            .orElseThrow(() -> new EmployeeNotFoundException("No active corporate employee found for user: " + userId));

        return CorporateEmployeeResponse.from(employee);
    }

    @Transactional
    public CorporateEmployeeResponse updateEmployeeStatus(Long employeeId, EmployeeStatus status) {
        CorporateEmployee employee = employeeRepository.findById(employeeId)
            .orElseThrow(() -> new EmployeeNotFoundException("Employee not found: " + employeeId));

        employee.setStatus(status);
        CorporateEmployee saved = employeeRepository.save(employee);

        return CorporateEmployeeResponse.from(saved);
    }

    // ============== Policy Management ==============

    @Transactional
    public PolicyResponse setPolicy(Long corporateId, PolicyRequest request) {
        if (!accountRepository.existsById(corporateId)) {
            throw new CorporateNotFoundException("Corporate account not found: " + corporateId);
        }

        CorporatePolicy policy = policyRepository.findByCorporateId(corporateId)
            .orElse(new CorporatePolicy());

        policy.setCorporateId(corporateId);
        policy.setMaxFarePerRide(request.maxFarePerRide());
        policy.setMaxFarePerDay(request.maxFarePerDay());
        policy.setMaxFarePerMonth(request.maxFarePerMonth());
        policy.setAllowedVehicleTypes(String.join(",", request.allowedVehicleTypes()));
        policy.setAllowedStartTime(request.allowedStartTime());
        policy.setAllowedEndTime(request.allowedEndTime());
        policy.setAllowedDays(String.join(",", request.allowedDays()));
        policy.setRequireApproval(request.requireApproval());
        policy.setApprovalThreshold(request.approvalThreshold());
        policy.setRequirePurpose(request.requirePurpose());
        policy.setAllowPersonalRides(request.allowPersonalRides());
        policy.setMaxRidesPerDay(request.maxRidesPerDay());

        CorporatePolicy saved = policyRepository.save(policy);

        return PolicyResponse.from(saved);
    }

    public PolicyResponse getPolicy(Long corporateId) {
        CorporatePolicy policy = policyRepository.findByCorporateId(corporateId)
            .orElseThrow(() -> new CorporateNotFoundException("Policy not found for corporate: " + corporateId));

        return PolicyResponse.from(policy);
    }

    private void createDefaultPolicy(Long corporateId) {
        CorporatePolicy policy = new CorporatePolicy();
        policy.setCorporateId(corporateId);
        policyRepository.save(policy);
    }

    // ============== Ride Validation ==============

    @Transactional(readOnly = true)
    public ValidateRideResponse validateRidePolicy(ValidateRideRequest request) {
        // Find employee by user ID
        Optional<CorporateEmployee> employeeOpt = employeeRepository.findByUserIdAndStatus(
            request.userId(), EmployeeStatus.ACTIVE);

        if (employeeOpt.isEmpty()) {
            return ValidateRideResponse.denied(List.of("User is not a corporate employee"));
        }

        CorporateEmployee employee = employeeOpt.get();
        CorporateAccount account = accountRepository.findById(employee.getCorporateId())
            .orElseThrow(() -> new CorporateNotFoundException("Corporate account not found"));

        if (account.getStatus() != CorporateStatus.ACTIVE) {
            return ValidateRideResponse.denied(List.of("Corporate account is not active"));
        }

        CorporatePolicy policy = policyRepository.findByCorporateId(account.getId())
            .orElseThrow(() -> new PolicyViolationException("No policy defined for corporate"));

        List<String> violations = new ArrayList<>();
        List<String> warnings = new ArrayList<>();

        // Check vehicle type
        List<String> allowedTypes = Arrays.asList(policy.getAllowedVehicleTypes().split(","));
        if (!allowedTypes.contains(request.vehicleType())) {
            violations.add("Vehicle type " + request.vehicleType() + " is not allowed");
        }

        // Check time window
        LocalTime now = LocalTime.now();
        if (now.isBefore(policy.getAllowedStartTime()) || now.isAfter(policy.getAllowedEndTime())) {
            violations.add("Rides not allowed at this time. Allowed: " +
                policy.getAllowedStartTime() + " - " + policy.getAllowedEndTime());
        }

        // Check day of week
        String today = LocalDate.now().getDayOfWeek().getDisplayName(TextStyle.SHORT, Locale.ENGLISH).toUpperCase();
        List<String> allowedDays = Arrays.asList(policy.getAllowedDays().split(","));
        if (!allowedDays.contains(today)) {
            violations.add("Rides not allowed on " + today);
        }

        // Check fare limits
        BigDecimal estimatedFare = request.estimatedFare();
        if (estimatedFare != null) {
            if (estimatedFare.compareTo(policy.getMaxFarePerRide()) > 0) {
                violations.add("Estimated fare exceeds maximum allowed per ride: " + policy.getMaxFarePerRide());
            }

            // Check daily fare
            LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
            LocalDateTime endOfDay = startOfDay.plusDays(1);
            BigDecimal todaysFare = rideRepository.getTotalFareToday(employee.getId(), startOfDay, endOfDay);
            if (todaysFare == null) todaysFare = BigDecimal.ZERO;

            if (todaysFare.add(estimatedFare).compareTo(policy.getMaxFarePerDay()) > 0) {
                warnings.add("This ride may exceed your daily limit of " + policy.getMaxFarePerDay());
            }
        }

        // Check daily ride count
        LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
        LocalDateTime endOfDay = startOfDay.plusDays(1);
        int ridesToday = rideRepository.countRidesToday(employee.getId(), startOfDay, endOfDay);
        if (ridesToday >= policy.getMaxRidesPerDay()) {
            violations.add("Maximum rides per day (" + policy.getMaxRidesPerDay() + ") exceeded");
        }

        // Check employee limit
        if (employee.getMonthlyRideLimit().compareTo(BigDecimal.ZERO) > 0) {
            if (employee.getUsedRideLimit().compareTo(employee.getMonthlyRideLimit()) >= 0) {
                violations.add("Monthly ride limit exceeded");
            } else if (estimatedFare != null &&
                       employee.getUsedRideLimit().add(estimatedFare).compareTo(employee.getMonthlyRideLimit()) > 0) {
                warnings.add("This ride may exceed your monthly limit");
            }
        }

        // Check corporate credit
        if (account.getAvailableCredit().compareTo(estimatedFare != null ? estimatedFare : BigDecimal.ZERO) < 0) {
            violations.add("Insufficient corporate credit");
        }

        // Check purpose requirement
        if (policy.isRequirePurpose() && (request.purpose() == null || request.purpose().isBlank())) {
            violations.add("Purpose is required for corporate rides");
        }

        if (!violations.isEmpty()) {
            return ValidateRideResponse.denied(violations);
        }

        // Check if approval is required
        boolean requiresApproval = policy.isRequireApproval() &&
            (estimatedFare == null || estimatedFare.compareTo(policy.getApprovalThreshold()) > 0);

        return ValidateRideResponse.allowed(
            account.getId(),
            employee.getId(),
            account.getCompanyName(),
            account.getAvailableCredit(),
            employee.getAvailableLimit(),
            requiresApproval,
            warnings
        );
    }

    // ============== Corporate Ride Management ==============

    @Transactional
    public CorporateRideResponse recordCorporateRide(CorporateRideRequest request) {
        CorporateEmployee employee = employeeRepository.findByUserId(request.userId())
            .orElseThrow(() -> new EmployeeNotFoundException("Employee not found for user: " + request.userId()));

        CorporateAccount account = accountRepository.findById(employee.getCorporateId())
            .orElseThrow(() -> new CorporateNotFoundException("Corporate account not found"));

        CorporatePolicy policy = policyRepository.findByCorporateId(account.getId())
            .orElseThrow(() -> new PolicyViolationException("No policy defined"));

        CorporateRide ride = new CorporateRide();
        ride.setRideId(request.rideId());
        ride.setCorporateId(account.getId());
        ride.setEmployeeId(employee.getId());
        ride.setPurpose(request.purpose());
        ride.setProjectCode(request.projectCode());
        ride.setCostCenter(request.costCenter());
        ride.setFareAmount(request.fareAmount() != null ? request.fareAmount() : BigDecimal.ZERO);
        ride.setPickupAddress(request.pickupAddress());
        ride.setDropAddress(request.dropAddress());

        // Determine if approval is required
        if (policy.isRequireApproval() &&
            request.fareAmount() != null &&
            request.fareAmount().compareTo(policy.getApprovalThreshold()) > 0) {
            ride.setApprovalStatus(ApprovalStatus.PENDING);
        } else {
            ride.setApprovalStatus(ApprovalStatus.NOT_REQUIRED);
        }

        CorporateRide saved = rideRepository.save(ride);

        // Update employee's last ride time
        employee.setLastRideAt(LocalDateTime.now());
        employeeRepository.save(employee);

        return CorporateRideResponse.from(saved);
    }

    @Transactional
    public void completeCorporateRide(Long rideId, BigDecimal actualFare) {
        CorporateRide ride = rideRepository.findByRideId(rideId)
            .orElse(null);

        if (ride == null) {
            return; // Not a corporate ride
        }

        ride.setFareAmount(actualFare);
        ride.setCompletedAt(LocalDateTime.now());
        rideRepository.save(ride);

        // Update employee's used limit
        CorporateEmployee employee = employeeRepository.findById(ride.getEmployeeId())
            .orElseThrow(() -> new EmployeeNotFoundException("Employee not found"));

        employee.setUsedRideLimit(employee.getUsedRideLimit().add(actualFare));
        employeeRepository.save(employee);

        // Update corporate's used credit
        CorporateAccount account = accountRepository.findById(ride.getCorporateId())
            .orElseThrow(() -> new CorporateNotFoundException("Corporate not found"));

        account.setUsedCredit(account.getUsedCredit().add(actualFare));
        accountRepository.save(account);
    }

    public List<CorporateRideResponse> getCorporateRides(Long corporateId) {
        if (!accountRepository.existsById(corporateId)) {
            throw new CorporateNotFoundException("Corporate account not found: " + corporateId);
        }

        return rideRepository.findByCorporateIdOrderByCreatedAtDesc(corporateId).stream()
            .map(CorporateRideResponse::from)
            .toList();
    }

    public List<CorporateRideResponse> getEmployeeRides(Long employeeId) {
        return rideRepository.findByEmployeeIdOrderByCreatedAtDesc(employeeId).stream()
            .map(CorporateRideResponse::from)
            .toList();
    }

    // ============== Invoice Management ==============

    @Transactional
    public InvoiceResponse generateMonthlyInvoice(Long corporateId, YearMonth billingMonth) {
        CorporateAccount account = accountRepository.findById(corporateId)
            .orElseThrow(() -> new CorporateNotFoundException("Corporate account not found: " + corporateId));

        // Check if invoice already exists
        if (invoiceRepository.findByCorporateIdAndBillingMonth(corporateId, billingMonth).isPresent()) {
            throw new IllegalArgumentException("Invoice already exists for " + billingMonth);
        }

        // Get completed rides for the billing period
        LocalDateTime startDate = billingMonth.atDay(1).atStartOfDay();
        LocalDateTime endDate = billingMonth.plusMonths(1).atDay(1).atStartOfDay();

        List<CorporateRide> rides = rideRepository.findCompletedRidesForBilling(corporateId, startDate, endDate);

        BigDecimal totalAmount = rides.stream()
            .map(CorporateRide::getFareAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal taxAmount = totalAmount.multiply(TAX_RATE).setScale(2, RoundingMode.HALF_UP);
        BigDecimal netAmount = totalAmount.add(taxAmount);

        CorporateInvoice invoice = new CorporateInvoice();
        invoice.setInvoiceNumber(generateInvoiceNumber(corporateId, billingMonth));
        invoice.setCorporateId(corporateId);
        invoice.setBillingMonth(billingMonth);
        invoice.setTotalRides(rides.size());
        invoice.setTotalAmount(totalAmount);
        invoice.setTaxAmount(taxAmount);
        invoice.setNetAmount(netAmount);
        invoice.setStatus(InvoiceStatus.GENERATED);
        invoice.setGeneratedAt(LocalDateTime.now());
        invoice.setDueDate(LocalDateTime.now().plusDays(30));

        CorporateInvoice saved = invoiceRepository.save(invoice);

        // Link rides to invoice
        for (CorporateRide ride : rides) {
            ride.setInvoiceId(saved.getId());
            rideRepository.save(ride);
        }

        kafkaTemplate.send("corporate-events", "invoice.generated",
            Map.of("corporateId", corporateId, "invoiceId", saved.getId(), "amount", netAmount));

        return InvoiceResponse.from(saved);
    }

    public List<InvoiceResponse> getInvoices(Long corporateId) {
        if (!accountRepository.existsById(corporateId)) {
            throw new CorporateNotFoundException("Corporate account not found: " + corporateId);
        }

        return invoiceRepository.findByCorporateIdOrderByBillingMonthDesc(corporateId).stream()
            .map(InvoiceResponse::from)
            .toList();
    }

    @Transactional
    public InvoiceResponse processPayment(PaymentRequest request) {
        CorporateInvoice invoice = invoiceRepository.findById(request.invoiceId())
            .orElseThrow(() -> new IllegalArgumentException("Invoice not found: " + request.invoiceId()));

        if (invoice.getStatus() == InvoiceStatus.PAID) {
            throw new IllegalArgumentException("Invoice is already paid");
        }

        if (request.amount().compareTo(invoice.getNetAmount()) < 0) {
            throw new IllegalArgumentException("Payment amount is less than invoice amount");
        }

        invoice.setStatus(InvoiceStatus.PAID);
        invoice.setPaidAt(LocalDateTime.now());
        invoice.setPaymentReference(request.paymentReference());
        invoice.setPaymentMethod(request.paymentMethod());
        invoice.setNotes(request.notes());

        CorporateInvoice saved = invoiceRepository.save(invoice);

        // Reset corporate's used credit
        CorporateAccount account = accountRepository.findById(invoice.getCorporateId())
            .orElseThrow(() -> new CorporateNotFoundException("Corporate not found"));

        account.setUsedCredit(account.getUsedCredit().subtract(invoice.getTotalAmount()));
        if (account.getUsedCredit().compareTo(BigDecimal.ZERO) < 0) {
            account.setUsedCredit(BigDecimal.ZERO);
        }
        accountRepository.save(account);

        kafkaTemplate.send("corporate-events", "payment.received",
            Map.of("corporateId", invoice.getCorporateId(), "invoiceId", invoice.getId(),
                   "amount", request.amount(), "reference", request.paymentReference()));

        return InvoiceResponse.from(saved);
    }

    private String generateInvoiceNumber(Long corporateId, YearMonth billingMonth) {
        return String.format("INV-%d-%s-%d",
            corporateId,
            billingMonth.toString().replace("-", ""),
            System.currentTimeMillis() % 10000);
    }

    // ============== Scheduled Tasks ==============

    @Scheduled(cron = "0 0 1 1 * *") // First day of each month at 1 AM
    @Transactional
    public void resetMonthlyLimits() {
        List<CorporateAccount> activeAccounts = accountRepository.findByStatus(CorporateStatus.ACTIVE);
        for (CorporateAccount account : activeAccounts) {
            employeeRepository.resetMonthlyLimits(account.getId());
        }
    }

    @Scheduled(cron = "0 0 2 1 * *") // First day of each month at 2 AM
    @Transactional
    public void generateMonthlyInvoices() {
        YearMonth lastMonth = YearMonth.now().minusMonths(1);
        List<CorporateAccount> activeAccounts = accountRepository.findByStatus(CorporateStatus.ACTIVE);

        for (CorporateAccount account : activeAccounts) {
            try {
                generateMonthlyInvoice(account.getId(), lastMonth);
            } catch (Exception e) {
                // Log error but continue with other accounts
                System.err.println("Failed to generate invoice for corporate " + account.getId() + ": " + e.getMessage());
            }
        }
    }

    @Scheduled(cron = "0 0 9 * * *") // Every day at 9 AM
    @Transactional
    public void markOverdueInvoices() {
        List<CorporateInvoice> overdueInvoices = invoiceRepository.findOverdueInvoices();
        for (CorporateInvoice invoice : overdueInvoices) {
            invoice.setStatus(InvoiceStatus.OVERDUE);
            invoiceRepository.save(invoice);

            kafkaTemplate.send("corporate-events", "invoice.overdue",
                Map.of("corporateId", invoice.getCorporateId(), "invoiceId", invoice.getId()));
        }
    }
}

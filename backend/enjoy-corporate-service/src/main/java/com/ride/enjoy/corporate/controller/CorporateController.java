package com.ride.enjoy.corporate.controller;

import com.ride.enjoy.corporate.dto.*;
import com.ride.enjoy.corporate.entity.CorporateAccount.CorporateStatus;
import com.ride.enjoy.corporate.entity.CorporateEmployee.EmployeeStatus;
import com.ride.enjoy.corporate.service.CorporateService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.YearMonth;
import java.util.List;

@RestController
@RequestMapping("/api/corporate")
@CrossOrigin(origins = "*")
public class CorporateController {

    private final CorporateService corporateService;

    public CorporateController(CorporateService corporateService) {
        this.corporateService = corporateService;
    }

    // ============== Corporate Account Endpoints ==============

    @PostMapping("/register")
    public ResponseEntity<CorporateAccountResponse> registerCorporate(
            @Valid @RequestBody RegisterCorporateRequest request) {
        return ResponseEntity.ok(corporateService.registerCorporate(request));
    }

    @GetMapping
    public ResponseEntity<List<CorporateAccountResponse>> getAllCorporates() {
        return ResponseEntity.ok(corporateService.getAllCorporates());
    }

    @GetMapping("/{id}")
    public ResponseEntity<CorporateAccountResponse> getCorporate(@PathVariable Long id) {
        return ResponseEntity.ok(corporateService.getCorporate(id));
    }

    @PostMapping("/{id}/approve")
    public ResponseEntity<CorporateAccountResponse> approveCorporate(
            @PathVariable Long id,
            @RequestParam Long approvedBy) {
        return ResponseEntity.ok(corporateService.approveCorporate(id, approvedBy));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<CorporateAccountResponse> updateCorporateStatus(
            @PathVariable Long id,
            @RequestParam CorporateStatus status) {
        return ResponseEntity.ok(corporateService.updateCorporateStatus(id, status));
    }

    // ============== Employee Endpoints ==============

    @PostMapping("/{id}/employees")
    public ResponseEntity<CorporateEmployeeResponse> addEmployee(
            @PathVariable Long id,
            @Valid @RequestBody AddEmployeeRequest request) {
        return ResponseEntity.ok(corporateService.addEmployee(id, request));
    }

    @GetMapping("/{id}/employees")
    public ResponseEntity<List<CorporateEmployeeResponse>> getEmployees(@PathVariable Long id) {
        return ResponseEntity.ok(corporateService.getEmployees(id));
    }

    @GetMapping("/employee/{userId}")
    public ResponseEntity<CorporateEmployeeResponse> getEmployeeByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(corporateService.getEmployeeByUserId(userId));
    }

    @PatchMapping("/employee/{employeeId}/status")
    public ResponseEntity<CorporateEmployeeResponse> updateEmployeeStatus(
            @PathVariable Long employeeId,
            @RequestParam EmployeeStatus status) {
        return ResponseEntity.ok(corporateService.updateEmployeeStatus(employeeId, status));
    }

    // ============== Policy Endpoints ==============

    @PostMapping("/{id}/policy")
    public ResponseEntity<PolicyResponse> setPolicy(
            @PathVariable Long id,
            @Valid @RequestBody PolicyRequest request) {
        return ResponseEntity.ok(corporateService.setPolicy(id, request));
    }

    @GetMapping("/{id}/policy")
    public ResponseEntity<PolicyResponse> getPolicy(@PathVariable Long id) {
        return ResponseEntity.ok(corporateService.getPolicy(id));
    }

    // ============== Ride Validation Endpoints ==============

    @PostMapping("/validate-ride")
    public ResponseEntity<ValidateRideResponse> validateRidePolicy(
            @Valid @RequestBody ValidateRideRequest request) {
        return ResponseEntity.ok(corporateService.validateRidePolicy(request));
    }

    @PostMapping("/rides")
    public ResponseEntity<CorporateRideResponse> recordCorporateRide(
            @Valid @RequestBody CorporateRideRequest request) {
        return ResponseEntity.ok(corporateService.recordCorporateRide(request));
    }

    @PostMapping("/rides/{rideId}/complete")
    public ResponseEntity<Void> completeCorporateRide(
            @PathVariable Long rideId,
            @RequestParam java.math.BigDecimal actualFare) {
        corporateService.completeCorporateRide(rideId, actualFare);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/{id}/rides")
    public ResponseEntity<List<CorporateRideResponse>> getCorporateRides(@PathVariable Long id) {
        return ResponseEntity.ok(corporateService.getCorporateRides(id));
    }

    @GetMapping("/employee/{employeeId}/rides")
    public ResponseEntity<List<CorporateRideResponse>> getEmployeeRides(@PathVariable Long employeeId) {
        return ResponseEntity.ok(corporateService.getEmployeeRides(employeeId));
    }

    // ============== Invoice Endpoints ==============

    @PostMapping("/{id}/invoices/generate")
    public ResponseEntity<InvoiceResponse> generateInvoice(
            @PathVariable Long id,
            @RequestParam String billingMonth) {
        YearMonth month = YearMonth.parse(billingMonth);
        return ResponseEntity.ok(corporateService.generateMonthlyInvoice(id, month));
    }

    @GetMapping("/{id}/invoices")
    public ResponseEntity<List<InvoiceResponse>> getInvoices(@PathVariable Long id) {
        return ResponseEntity.ok(corporateService.getInvoices(id));
    }

    @PostMapping("/invoices/payment")
    public ResponseEntity<InvoiceResponse> processPayment(
            @Valid @RequestBody PaymentRequest request) {
        return ResponseEntity.ok(corporateService.processPayment(request));
    }
}

package com.ride.enjoy.driver.service;

import com.ride.enjoy.driver.dto.*;
import com.ride.enjoy.driver.entity.Driver;
import com.ride.enjoy.driver.entity.DriverEarnings;
import com.ride.enjoy.driver.entity.DriverIncentive;
import com.ride.enjoy.driver.entity.DriverPayout;
import com.ride.enjoy.driver.enums.IncentiveStatus;
import com.ride.enjoy.driver.enums.PayoutStatus;
import com.ride.enjoy.driver.exception.DriverNotFoundException;
import com.ride.enjoy.driver.repository.DriverEarningsRepository;
import com.ride.enjoy.driver.repository.DriverIncentiveRepository;
import com.ride.enjoy.driver.repository.DriverPayoutRepository;
import com.ride.enjoy.driver.repository.DriverRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.time.temporal.TemporalAdjusters;
import java.util.List;

@Service
public class EarningsService {

    private static final BigDecimal COMMISSION_RATE = new BigDecimal("0.20"); // 20% commission
    private static final BigDecimal INSTANT_PAYOUT_FEE = new BigDecimal("10.00");
    private static final BigDecimal MINIMUM_PAYOUT_AMOUNT = new BigDecimal("100.00");
    private static final int MAX_INSTANT_PAYOUTS_PER_DAY = 3;

    private final DriverRepository driverRepository;
    private final DriverEarningsRepository earningsRepository;
    private final DriverIncentiveRepository incentiveRepository;
    private final DriverPayoutRepository payoutRepository;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    public EarningsService(DriverRepository driverRepository,
                          DriverEarningsRepository earningsRepository,
                          DriverIncentiveRepository incentiveRepository,
                          DriverPayoutRepository payoutRepository,
                          KafkaTemplate<String, Object> kafkaTemplate) {
        this.driverRepository = driverRepository;
        this.earningsRepository = earningsRepository;
        this.incentiveRepository = incentiveRepository;
        this.payoutRepository = payoutRepository;
        this.kafkaTemplate = kafkaTemplate;
    }

    // ==================== EARNINGS SUMMARY ====================

    public EarningsSummaryResponse getEarningsSummary(Long driverId) {
        Driver driver = getDriverOrThrow(driverId);
        LocalDate today = LocalDate.now();
        LocalDate weekStart = today.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        LocalDate monthStart = today.withDayOfMonth(1);

        BigDecimal todayEarnings = earningsRepository.getNetEarningsBetweenDates(driverId, today, today);
        BigDecimal weeklyEarnings = earningsRepository.getNetEarningsBetweenDates(driverId, weekStart, today);
        BigDecimal monthlyEarnings = earningsRepository.getNetEarningsBetweenDates(driverId, monthStart, today);

        BigDecimal pendingPayout = payoutRepository.getPendingPayoutAmount(driverId);

        Integer todayRides = earningsRepository.getRidesCompletedBetweenDates(driverId, today, today);
        Integer weeklyRides = earningsRepository.getRidesCompletedBetweenDates(driverId, weekStart, today);
        Integer monthlyRides = earningsRepository.getRidesCompletedBetweenDates(driverId, monthStart, today);

        Integer todayOnlineMinutes = earningsRepository.getOnlineMinutesBetweenDates(driverId, today, today);

        BigDecimal todayTips = earningsRepository.getTipsBetweenDates(driverId, today, today);
        BigDecimal weeklyTips = earningsRepository.getTipsBetweenDates(driverId, weekStart, today);

        BigDecimal todayCommission = earningsRepository.getCommissionBetweenDates(driverId, today, today);
        BigDecimal weeklyCommission = earningsRepository.getCommissionBetweenDates(driverId, weekStart, today);

        BigDecimal todayIncentives = earningsRepository.getIncentivesBetweenDates(driverId, today, today);
        BigDecimal weeklyIncentives = earningsRepository.getIncentivesBetweenDates(driverId, weekStart, today);

        return new EarningsSummaryResponse(
                driverId,
                todayEarnings,
                weeklyEarnings,
                monthlyEarnings,
                driver.getTotalEarnings(),
                pendingPayout,
                driver.getWalletBalance(),
                todayRides,
                weeklyRides,
                monthlyRides,
                todayOnlineMinutes,
                todayTips,
                weeklyTips,
                todayCommission,
                weeklyCommission,
                todayIncentives,
                weeklyIncentives
        );
    }

    // ==================== DAILY EARNINGS ====================

    public List<DailyEarningsResponse> getDailyEarnings(Long driverId, LocalDate startDate, LocalDate endDate) {
        getDriverOrThrow(driverId);
        List<DriverEarnings> earnings = earningsRepository
                .findByDriverIdAndEarningsDateBetweenOrderByEarningsDateDesc(driverId, startDate, endDate);

        return earnings.stream()
                .map(this::mapToDailyResponse)
                .toList();
    }

    public List<DailyEarningsResponse> getLast7DaysEarnings(Long driverId) {
        LocalDate today = LocalDate.now();
        LocalDate weekAgo = today.minusDays(6);
        return getDailyEarnings(driverId, weekAgo, today);
    }

    // ==================== WEEKLY EARNINGS ====================

    public WeeklyEarningsResponse getWeeklyEarnings(Long driverId, LocalDate weekStartDate) {
        getDriverOrThrow(driverId);
        LocalDate weekEndDate = weekStartDate.plusDays(6);

        List<DriverEarnings> earnings = earningsRepository
                .findByDriverIdAndEarningsDateBetweenOrderByEarningsDateDesc(driverId, weekStartDate, weekEndDate);

        BigDecimal totalGross = earningsRepository.getGrossEarningsBetweenDates(driverId, weekStartDate, weekEndDate);
        BigDecimal totalCommission = earningsRepository.getCommissionBetweenDates(driverId, weekStartDate, weekEndDate);
        BigDecimal totalNet = earningsRepository.getNetEarningsBetweenDates(driverId, weekStartDate, weekEndDate);
        BigDecimal totalTips = earningsRepository.getTipsBetweenDates(driverId, weekStartDate, weekEndDate);
        BigDecimal totalIncentives = earningsRepository.getIncentivesBetweenDates(driverId, weekStartDate, weekEndDate);
        Integer totalRides = earningsRepository.getRidesCompletedBetweenDates(driverId, weekStartDate, weekEndDate);
        Integer totalOnlineMinutes = earningsRepository.getOnlineMinutesBetweenDates(driverId, weekStartDate, weekEndDate);

        long daysWithEarnings = earnings.stream().filter(e -> e.getNetEarnings().compareTo(BigDecimal.ZERO) > 0).count();
        BigDecimal averageDaily = daysWithEarnings > 0
                ? totalNet.divide(BigDecimal.valueOf(daysWithEarnings), 2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;

        List<DailyEarningsResponse> dailyBreakdown = earnings.stream()
                .map(this::mapToDailyResponse)
                .toList();

        return new WeeklyEarningsResponse(
                weekStartDate,
                weekEndDate,
                totalGross,
                totalCommission,
                totalNet,
                totalTips,
                totalIncentives,
                totalRides,
                totalOnlineMinutes,
                averageDaily,
                dailyBreakdown
        );
    }

    public WeeklyEarningsResponse getCurrentWeekEarnings(Long driverId) {
        LocalDate weekStart = LocalDate.now().with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        return getWeeklyEarnings(driverId, weekStart);
    }

    // ==================== COMMISSION CALCULATION ====================

    @Transactional
    public void recordRideEarnings(Long driverId, BigDecimal fareAmount, BigDecimal tipAmount) {
        getDriverOrThrow(driverId);
        LocalDate today = LocalDate.now();

        DriverEarnings earnings = earningsRepository.findByDriverIdAndEarningsDate(driverId, today)
                .orElseGet(() -> {
                    DriverEarnings newEarnings = new DriverEarnings();
                    newEarnings.setDriverId(driverId);
                    newEarnings.setEarningsDate(today);
                    return newEarnings;
                });

        BigDecimal commission = calculateCommission(driverId, fareAmount);
        BigDecimal netEarning = fareAmount.subtract(commission).add(tipAmount);

        earnings.setGrossEarnings(earnings.getGrossEarnings().add(fareAmount));
        earnings.setCommission(earnings.getCommission().add(commission));
        earnings.setNetEarnings(earnings.getNetEarnings().add(netEarning));
        earnings.setTips(earnings.getTips().add(tipAmount));
        earnings.setRidesCompleted(earnings.getRidesCompleted() + 1);

        earningsRepository.save(earnings);

        // Update driver total earnings and wallet
        Driver driver = driverRepository.findById(driverId).orElseThrow();
        driver.setTotalEarnings(driver.getTotalEarnings().add(netEarning));
        driver.setWalletBalance(driver.getWalletBalance().add(netEarning));
        driverRepository.save(driver);

        // Update incentive progress
        updateIncentiveProgress(driverId);

        kafkaTemplate.send("driver-earnings", driverId.toString(),
                new EarningsEvent(driverId, fareAmount, commission, netEarning, tipAmount, today));
    }

    private BigDecimal calculateCommission(Long driverId, BigDecimal fareAmount) {
        Driver driver = driverRepository.findById(driverId).orElseThrow();

        // Check if driver has subscription (zero commission)
        if (driver.getSubscriptionType() != null &&
            driver.getSubscriptionType() != com.ride.enjoy.common.enums.SubscriptionType.NONE) {
            return BigDecimal.ZERO;
        }

        return fareAmount.multiply(COMMISSION_RATE).setScale(2, RoundingMode.HALF_UP);
    }

    // ==================== INCENTIVES ====================

    public List<IncentiveResponse> getActiveIncentives(Long driverId) {
        getDriverOrThrow(driverId);
        LocalDate today = LocalDate.now();
        return incentiveRepository.findActiveIncentives(driverId, today)
                .stream()
                .map(this::mapToIncentiveResponse)
                .toList();
    }

    public List<IncentiveResponse> getCompletedIncentives(Long driverId) {
        getDriverOrThrow(driverId);
        return incentiveRepository.findCompletedIncentives(driverId)
                .stream()
                .map(this::mapToIncentiveResponse)
                .toList();
    }

    public List<IncentiveResponse> getAllIncentives(Long driverId) {
        getDriverOrThrow(driverId);
        return incentiveRepository.findByDriverIdOrderByCreatedAtDesc(driverId)
                .stream()
                .map(this::mapToIncentiveResponse)
                .toList();
    }

    @Transactional
    public void updateIncentiveProgress(Long driverId) {
        LocalDate today = LocalDate.now();
        List<DriverIncentive> activeIncentives = incentiveRepository.findActiveIncentives(driverId, today);

        for (DriverIncentive incentive : activeIncentives) {
            int currentProgress = calculateIncentiveProgress(driverId, incentive);
            incentive.setCurrentValue(currentProgress);

            if (incentive.isCompleted() && incentive.getStatus() == IncentiveStatus.ACTIVE) {
                incentive.setStatus(IncentiveStatus.COMPLETED);
                incentive.setCompletedAt(LocalDateTime.now());

                kafkaTemplate.send("driver-incentives", driverId.toString(),
                        new IncentiveCompletedEvent(driverId, incentive.getId(), incentive.getBonusAmount()));
            }

            incentiveRepository.save(incentive);
        }
    }

    private int calculateIncentiveProgress(Long driverId, DriverIncentive incentive) {
        return switch (incentive.getType()) {
            case RIDES_COUNT, WEEKLY_TARGET ->
                earningsRepository.getRidesCompletedBetweenDates(
                    driverId, incentive.getStartDate(), LocalDate.now());
            case PEAK_HOURS, STREAK, SURGE_RIDE_BONUS, AREA_BONUS ->
                incentive.getCurrentValue(); // These are updated separately
            default -> incentive.getCurrentValue();
        };
    }

    @Transactional
    public IncentiveResponse claimIncentive(Long driverId, Long incentiveId) {
        DriverIncentive incentive = incentiveRepository.findById(incentiveId)
                .orElseThrow(() -> new IllegalArgumentException("Incentive not found"));

        if (!incentive.getDriverId().equals(driverId)) {
            throw new IllegalArgumentException("Incentive does not belong to this driver");
        }

        if (incentive.getStatus() != IncentiveStatus.COMPLETED) {
            throw new IllegalArgumentException("Incentive is not ready to be claimed");
        }

        incentive.setStatus(IncentiveStatus.CLAIMED);
        incentive.setClaimedAt(LocalDateTime.now());

        // Add bonus to driver wallet
        Driver driver = driverRepository.findById(driverId).orElseThrow();
        driver.setWalletBalance(driver.getWalletBalance().add(incentive.getBonusAmount()));
        driverRepository.save(driver);

        // Record the incentive bonus in earnings
        LocalDate today = LocalDate.now();
        DriverEarnings earnings = earningsRepository.findByDriverIdAndEarningsDate(driverId, today)
                .orElseGet(() -> {
                    DriverEarnings newEarnings = new DriverEarnings();
                    newEarnings.setDriverId(driverId);
                    newEarnings.setEarningsDate(today);
                    return newEarnings;
                });
        earnings.setIncentiveBonus(earnings.getIncentiveBonus().add(incentive.getBonusAmount()));
        earnings.setNetEarnings(earnings.getNetEarnings().add(incentive.getBonusAmount()));
        earningsRepository.save(earnings);

        return mapToIncentiveResponse(incentiveRepository.save(incentive));
    }

    // ==================== PAYOUTS ====================

    public List<PayoutResponse> getPayoutHistory(Long driverId) {
        getDriverOrThrow(driverId);
        return payoutRepository.findByDriverIdOrderByCreatedAtDesc(driverId)
                .stream()
                .map(this::mapToPayoutResponse)
                .toList();
    }

    public Page<PayoutResponse> getPayoutHistory(Long driverId, Pageable pageable) {
        getDriverOrThrow(driverId);
        return payoutRepository.findByDriverIdOrderByCreatedAtDesc(driverId, pageable)
                .map(this::mapToPayoutResponse);
    }

    @Transactional
    public PayoutResponse requestInstantPayout(Long driverId, InstantPayoutRequest request) {
        Driver driver = getDriverOrThrow(driverId);

        // Validate amount
        if (request.amount().compareTo(MINIMUM_PAYOUT_AMOUNT) < 0) {
            throw new IllegalArgumentException("Minimum payout amount is " + MINIMUM_PAYOUT_AMOUNT);
        }

        BigDecimal totalAmount = request.amount().add(INSTANT_PAYOUT_FEE);
        if (driver.getWalletBalance().compareTo(totalAmount) < 0) {
            throw new IllegalArgumentException("Insufficient wallet balance");
        }

        // Check daily instant payout limit
        LocalDateTime dayStart = LocalDate.now().atStartOfDay();
        Long todayPayouts = payoutRepository.countInstantPayoutsSince(driverId, dayStart);
        if (todayPayouts >= MAX_INSTANT_PAYOUTS_PER_DAY) {
            throw new IllegalArgumentException("Daily instant payout limit reached");
        }

        // Deduct from wallet
        driver.setWalletBalance(driver.getWalletBalance().subtract(totalAmount));
        driverRepository.save(driver);

        // Create payout
        DriverPayout payout = new DriverPayout();
        payout.setDriverId(driverId);
        payout.setAmount(request.amount());
        payout.setIsInstantPayout(true);
        payout.setInstantPayoutFee(INSTANT_PAYOUT_FEE);
        payout.setStatus(PayoutStatus.PROCESSING);
        payout.setProcessedAt(LocalDateTime.now());
        // TODO: Get bank details from driver profile
        payout.setBankAccountNumber("**** **** **** 1234");
        payout.setBankName("Default Bank");

        DriverPayout saved = payoutRepository.save(payout);

        kafkaTemplate.send("driver-payouts", driverId.toString(),
                new PayoutRequestedEvent(driverId, saved.getId(), request.amount(), true));

        return mapToPayoutResponse(saved);
    }

    @Transactional
    public void scheduleWeeklyPayout(Long driverId) {
        Driver driver = getDriverOrThrow(driverId);

        if (driver.getWalletBalance().compareTo(MINIMUM_PAYOUT_AMOUNT) < 0) {
            return; // Not enough balance for payout
        }

        DriverPayout payout = new DriverPayout();
        payout.setDriverId(driverId);
        payout.setAmount(driver.getWalletBalance());
        payout.setIsInstantPayout(false);
        payout.setStatus(PayoutStatus.PENDING);
        payout.setScheduledAt(getNextPayoutDate());
        payout.setBankAccountNumber("**** **** **** 1234");
        payout.setBankName("Default Bank");

        // Reset wallet balance
        driver.setWalletBalance(BigDecimal.ZERO);
        driverRepository.save(driver);

        payoutRepository.save(payout);
    }

    private LocalDateTime getNextPayoutDate() {
        LocalDate today = LocalDate.now();
        LocalDate nextMonday = today.with(TemporalAdjusters.next(DayOfWeek.MONDAY));
        return nextMonday.atTime(10, 0); // 10 AM on Monday
    }

    // ==================== HELPER METHODS ====================

    private Driver getDriverOrThrow(Long driverId) {
        return driverRepository.findById(driverId)
                .orElseThrow(() -> new DriverNotFoundException("Driver not found: " + driverId));
    }

    private DailyEarningsResponse mapToDailyResponse(DriverEarnings earnings) {
        return new DailyEarningsResponse(
                earnings.getEarningsDate(),
                earnings.getGrossEarnings(),
                earnings.getCommission(),
                earnings.getNetEarnings(),
                earnings.getTips(),
                earnings.getIncentiveBonus(),
                earnings.getRidesCompleted(),
                earnings.getOnlineMinutes(),
                earnings.getEarningsDate().getDayOfWeek().toString()
        );
    }

    private IncentiveResponse mapToIncentiveResponse(DriverIncentive incentive) {
        int daysRemaining = (int) ChronoUnit.DAYS.between(LocalDate.now(), incentive.getEndDate());
        return new IncentiveResponse(
                incentive.getId(),
                incentive.getType(),
                incentive.getTitle(),
                incentive.getDescription(),
                incentive.getTargetValue(),
                incentive.getCurrentValue(),
                incentive.getProgressPercentage(),
                incentive.getBonusAmount(),
                incentive.getStartDate(),
                incentive.getEndDate(),
                incentive.getStatus(),
                incentive.isCompleted(),
                incentive.getCompletedAt(),
                incentive.getClaimedAt(),
                Math.max(0, daysRemaining)
        );
    }

    private PayoutResponse mapToPayoutResponse(DriverPayout payout) {
        return new PayoutResponse(
                payout.getId(),
                payout.getAmount(),
                payout.getStatus(),
                payout.getMaskedAccountNumber(),
                payout.getBankName(),
                payout.getTransactionId(),
                payout.getIsInstantPayout(),
                payout.getInstantPayoutFee(),
                payout.getScheduledAt(),
                payout.getProcessedAt(),
                payout.getCompletedAt(),
                payout.getCreatedAt(),
                payout.getFailureReason()
        );
    }

    // Event Records
    public record EarningsEvent(Long driverId, BigDecimal fare, BigDecimal commission,
                                BigDecimal netEarnings, BigDecimal tip, LocalDate date) {}

    public record IncentiveCompletedEvent(Long driverId, Long incentiveId, BigDecimal bonusAmount) {}

    public record PayoutRequestedEvent(Long driverId, Long payoutId, BigDecimal amount, boolean isInstant) {}
}

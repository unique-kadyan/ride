package com.ride.enjoy.driver.controller;

import com.ride.enjoy.driver.dto.*;
import com.ride.enjoy.driver.service.EarningsService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.List;

@RestController
@RequestMapping("/api/drivers/{driverId}/earnings")
public class EarningsController {

    private final EarningsService earningsService;

    public EarningsController(EarningsService earningsService) {
        this.earningsService = earningsService;
    }

    // ==================== EARNINGS SUMMARY ====================

    /**
     * Get earnings summary for a driver including today, weekly, monthly totals
     */
    @GetMapping
    public ResponseEntity<EarningsSummaryResponse> getEarningsSummary(@PathVariable Long driverId) {
        return ResponseEntity.ok(earningsService.getEarningsSummary(driverId));
    }

    // ==================== DAILY EARNINGS ====================

    /**
     * Get daily earnings breakdown for the last 7 days
     */
    @GetMapping("/daily")
    public ResponseEntity<List<DailyEarningsResponse>> getDailyEarnings(
            @PathVariable Long driverId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {

        if (startDate == null || endDate == null) {
            return ResponseEntity.ok(earningsService.getLast7DaysEarnings(driverId));
        }
        return ResponseEntity.ok(earningsService.getDailyEarnings(driverId, startDate, endDate));
    }

    // ==================== WEEKLY EARNINGS ====================

    /**
     * Get weekly earnings breakdown with daily details
     */
    @GetMapping("/weekly")
    public ResponseEntity<WeeklyEarningsResponse> getWeeklyEarnings(
            @PathVariable Long driverId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate weekStartDate) {

        if (weekStartDate == null) {
            return ResponseEntity.ok(earningsService.getCurrentWeekEarnings(driverId));
        }
        return ResponseEntity.ok(earningsService.getWeeklyEarnings(driverId, weekStartDate));
    }

    /**
     * Get previous weeks' earnings for comparison
     */
    @GetMapping("/weekly/history")
    public ResponseEntity<List<WeeklyEarningsResponse>> getWeeklyEarningsHistory(
            @PathVariable Long driverId,
            @RequestParam(defaultValue = "4") int weeks) {

        LocalDate currentWeekStart = LocalDate.now().with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        List<WeeklyEarningsResponse> weeklyHistory = new java.util.ArrayList<>();

        for (int i = 0; i < weeks; i++) {
            LocalDate weekStart = currentWeekStart.minusWeeks(i);
            weeklyHistory.add(earningsService.getWeeklyEarnings(driverId, weekStart));
        }

        return ResponseEntity.ok(weeklyHistory);
    }

    // ==================== INCENTIVES ====================

    /**
     * Get all active incentives for a driver
     */
    @GetMapping("/incentives")
    public ResponseEntity<List<IncentiveResponse>> getActiveIncentives(@PathVariable Long driverId) {
        return ResponseEntity.ok(earningsService.getActiveIncentives(driverId));
    }

    /**
     * Get completed incentives for a driver
     */
    @GetMapping("/incentives/completed")
    public ResponseEntity<List<IncentiveResponse>> getCompletedIncentives(@PathVariable Long driverId) {
        return ResponseEntity.ok(earningsService.getCompletedIncentives(driverId));
    }

    /**
     * Get all incentives (active, completed, expired) for a driver
     */
    @GetMapping("/incentives/all")
    public ResponseEntity<List<IncentiveResponse>> getAllIncentives(@PathVariable Long driverId) {
        return ResponseEntity.ok(earningsService.getAllIncentives(driverId));
    }

    /**
     * Claim a completed incentive bonus
     */
    @PostMapping("/incentives/{incentiveId}/claim")
    public ResponseEntity<IncentiveResponse> claimIncentive(
            @PathVariable Long driverId,
            @PathVariable Long incentiveId) {
        return ResponseEntity.ok(earningsService.claimIncentive(driverId, incentiveId));
    }

    // ==================== PAYOUTS ====================

    /**
     * Get payout history for a driver
     */
    @GetMapping("/payouts")
    public ResponseEntity<List<PayoutResponse>> getPayoutHistory(@PathVariable Long driverId) {
        return ResponseEntity.ok(earningsService.getPayoutHistory(driverId));
    }

    /**
     * Get paginated payout history
     */
    @GetMapping("/payouts/paginated")
    public ResponseEntity<Page<PayoutResponse>> getPayoutHistoryPaginated(
            @PathVariable Long driverId,
            @PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(earningsService.getPayoutHistory(driverId, pageable));
    }

    /**
     * Request an instant payout
     */
    @PostMapping("/payouts/instant")
    public ResponseEntity<PayoutResponse> requestInstantPayout(
            @PathVariable Long driverId,
            @Valid @RequestBody InstantPayoutRequest request) {
        return ResponseEntity.ok(earningsService.requestInstantPayout(driverId, request));
    }
}

package com.ride.enjoy.driver.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.ride.enjoy.driver.dto.DriverIncentiveProgressResponse;
import com.ride.enjoy.driver.dto.IncentiveProgressUpdateRequest;
import com.ride.enjoy.driver.dto.IncentiveRequest;
import com.ride.enjoy.driver.entity.Incentive;
import com.ride.enjoy.driver.service.IncentiveService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/incentives")
public class IncentiveController {

    private final IncentiveService incentiveService;

    public IncentiveController(IncentiveService incentiveService) {
        this.incentiveService = incentiveService;
    }

    // Get all active incentives
    @GetMapping("/active")
    public ResponseEntity<List<Incentive>> getActiveIncentives() {
        return ResponseEntity.ok(incentiveService.getActiveIncentives());
    }

    // Get driver's incentives with progress
    @GetMapping("/driver/{driverId}")
    public ResponseEntity<List<DriverIncentiveProgressResponse>> getDriverIncentives(
            @PathVariable Long driverId) {
        return ResponseEntity.ok(incentiveService.getDriverIncentives(driverId));
    }

    // Track incentive progress (internal API, called by ride completion events)
    @PostMapping("/progress")
    public ResponseEntity<DriverIncentiveProgressResponse> trackProgress(
            @Valid @RequestBody IncentiveProgressUpdateRequest request) {
        return ResponseEntity.ok(incentiveService.trackIncentiveProgress(request));
    }

    // Claim incentive bonus
    @PostMapping("/claim/{incentiveId}")
    public ResponseEntity<DriverIncentiveProgressResponse> claimBonus(
            @PathVariable Long incentiveId,
            @RequestParam Long driverId) {
        return ResponseEntity.ok(incentiveService.claimIncentiveBonus(driverId, incentiveId));
    }

    // Check if current time is peak hour
    @GetMapping("/peak-hour")
    public ResponseEntity<PeakHourResponse> isPeakHour() {
        boolean isPeak = incentiveService.isPeakHour();
        return ResponseEntity.ok(new PeakHourResponse(isPeak,
                isPeak ? "Current time is peak hour - earn bonus!" : "Not peak hour currently"));
    }

    // ============ Admin Endpoints ============

    // Get all incentives (admin)
    @GetMapping
    public ResponseEntity<List<Incentive>> getAllIncentives() {
        return ResponseEntity.ok(incentiveService.getAllIncentives());
    }

    // Create new incentive (admin)
    @PostMapping
    public ResponseEntity<Incentive> createIncentive(
            @Valid @RequestBody IncentiveRequest request) {
        return ResponseEntity.ok(incentiveService.createIncentive(request));
    }

    // Update incentive (admin)
    @PutMapping("/{id}")
    public ResponseEntity<Incentive> updateIncentive(
            @PathVariable Long id,
            @Valid @RequestBody IncentiveRequest request) {
        return ResponseEntity.ok(incentiveService.updateIncentive(id, request));
    }

    // Deactivate incentive (admin)
    @DeleteMapping("/{id}")
    public ResponseEntity<Incentive> deactivateIncentive(@PathVariable Long id) {
        return ResponseEntity.ok(incentiveService.deactivateIncentive(id));
    }

    // Get incentive statistics (admin)
    @GetMapping("/{id}/stats")
    public ResponseEntity<IncentiveService.IncentiveStatsResponse> getIncentiveStats(
            @PathVariable Long id) {
        return ResponseEntity.ok(incentiveService.getIncentiveStats(id));
    }

    // Response record for peak hour check
    public record PeakHourResponse(boolean isPeakHour, String message) {}
}

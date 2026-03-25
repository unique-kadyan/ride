package com.ride.enjoy.driver.controller;

import com.ride.enjoy.driver.dto.*;
import com.ride.enjoy.driver.service.DriverReferralService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/driver-referrals")
public class DriverReferralController {

    private final DriverReferralService driverReferralService;

    public DriverReferralController(DriverReferralService driverReferralService) {
        this.driverReferralService = driverReferralService;
    }

    /**
     * Get or generate referral code for a driver
     */
    @GetMapping("/code/{driverId}")
    public ResponseEntity<DriverReferralCodeResponse> getReferralCode(@PathVariable Long driverId) {
        return ResponseEntity.ok(driverReferralService.generateReferralCode(driverId));
    }

    /**
     * Apply a referral code (used during new driver registration)
     */
    @PostMapping("/apply")
    public ResponseEntity<DriverReferralResponse> applyReferralCode(
            @Valid @RequestBody ApplyDriverReferralRequest request) {
        return ResponseEntity.ok(driverReferralService.applyReferralCode(request));
    }

    /**
     * Track ride completion for referral rewards
     */
    @PostMapping("/track-ride/{driverId}")
    public ResponseEntity<Void> trackRideCompletion(@PathVariable Long driverId) {
        driverReferralService.trackRideCompletion(driverId);
        return ResponseEntity.ok().build();
    }

    /**
     * Get referral statistics for a driver
     */
    @GetMapping("/stats/{driverId}")
    public ResponseEntity<DriverReferralStatsResponse> getReferralStats(@PathVariable Long driverId) {
        return ResponseEntity.ok(driverReferralService.getReferralStats(driverId));
    }

    /**
     * Get referral history for a driver
     */
    @GetMapping("/history/{driverId}")
    public ResponseEntity<List<DriverReferralResponse>> getReferralHistory(@PathVariable Long driverId) {
        return ResponseEntity.ok(driverReferralService.getReferralHistory(driverId));
    }

    /**
     * Get top referring drivers (admin)
     */
    @GetMapping("/admin/top-referrers")
    public ResponseEntity<List<DriverReferralCodeResponse>> getTopReferrers(
            @RequestParam(defaultValue = "10") int limit) {
        return ResponseEntity.ok(driverReferralService.getTopReferrers(limit));
    }
}

package com.ride.enjoy.user.controller;

import com.ride.enjoy.user.dto.*;
import com.ride.enjoy.user.enums.ReferralStatus;
import com.ride.enjoy.user.service.ReferralService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/referrals")
public class ReferralController {

    private final ReferralService referralService;

    public ReferralController(ReferralService referralService) {
        this.referralService = referralService;
    }

    /**
     * Get or generate referral code for a user
     */
    @GetMapping("/code/{userId}")
    public ResponseEntity<ReferralCodeResponse> getReferralCode(@PathVariable Long userId) {
        return ResponseEntity.ok(referralService.generateReferralCode(userId));
    }

    /**
     * Apply a referral code (used during new user registration)
     */
    @PostMapping("/apply")
    public ResponseEntity<ReferralResponse> applyReferralCode(
            @Valid @RequestBody ApplyReferralRequest request) {
        return ResponseEntity.ok(referralService.applyReferralCode(request));
    }

    /**
     * Track referral reward (called when referee completes first ride)
     */
    @PostMapping("/track/{refereeId}")
    public ResponseEntity<Void> trackReferralReward(@PathVariable Long refereeId) {
        referralService.trackReferralReward(refereeId);
        return ResponseEntity.ok().build();
    }

    /**
     * Get referral statistics for a user
     */
    @GetMapping("/stats/{userId}")
    public ResponseEntity<ReferralStatsResponse> getReferralStats(@PathVariable Long userId) {
        return ResponseEntity.ok(referralService.getReferralStats(userId));
    }

    /**
     * Get referral history for a user (includes referrals and rewards)
     */
    @GetMapping("/history/{userId}")
    public ResponseEntity<ReferralHistoryResponse> getReferralHistory(@PathVariable Long userId) {
        return ResponseEntity.ok(referralService.getReferralHistory(userId));
    }

    // Admin endpoints

    /**
     * Get top referrers (admin)
     */
    @GetMapping("/admin/top-referrers")
    public ResponseEntity<List<ReferralCodeResponse>> getTopReferrers(
            @RequestParam(defaultValue = "10") int limit) {
        return ResponseEntity.ok(referralService.getTopReferrers(limit));
    }

    /**
     * Get all referrals with optional status filter (admin)
     */
    @GetMapping("/admin/all")
    public ResponseEntity<List<ReferralResponse>> getAllReferrals(
            @RequestParam(required = false) ReferralStatus status) {
        return ResponseEntity.ok(referralService.getAllReferrals(status));
    }

    /**
     * Get flagged referrals for fraud review (admin)
     */
    @GetMapping("/admin/flagged")
    public ResponseEntity<List<ReferralResponse>> getFlaggedReferrals() {
        return ResponseEntity.ok(referralService.getFlaggedReferrals());
    }
}

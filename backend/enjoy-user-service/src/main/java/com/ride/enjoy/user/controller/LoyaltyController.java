package com.ride.enjoy.user.controller;

import com.ride.enjoy.user.dto.*;
import com.ride.enjoy.user.service.LoyaltyService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/loyalty")
public class LoyaltyController {

    private final LoyaltyService loyaltyService;

    public LoyaltyController(LoyaltyService loyaltyService) {
        this.loyaltyService = loyaltyService;
    }

    /**
     * Get loyalty status for a user
     * GET /api/loyalty/{userId}
     */
    @GetMapping("/{userId}")
    public ResponseEntity<LoyaltyStatusResponse> getLoyaltyStatus(@PathVariable Long userId) {
        return ResponseEntity.ok(loyaltyService.getLoyaltyStatus(userId));
    }

    /**
     * Get points history for a user
     * GET /api/loyalty/{userId}/points
     */
    @GetMapping("/{userId}/points")
    public ResponseEntity<Page<PointsTransactionResponse>> getPointsHistory(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(loyaltyService.getPointsHistory(userId, pageable));
    }

    /**
     * Get available rewards
     * GET /api/loyalty/rewards
     */
    @GetMapping("/rewards")
    public ResponseEntity<List<LoyaltyRewardResponse>> getAvailableRewards(
            @RequestParam(required = false) Long userId) {
        if (userId != null) {
            return ResponseEntity.ok(loyaltyService.getAvailableRewards(userId));
        }
        return ResponseEntity.ok(loyaltyService.getAllActiveRewards());
    }

    /**
     * Redeem a reward
     * POST /api/loyalty/redeem
     */
    @PostMapping("/redeem")
    public ResponseEntity<RedeemedRewardResponse> redeemReward(
            @RequestParam Long userId,
            @Valid @RequestBody RedeemRewardRequest request) {
        return ResponseEntity.ok(loyaltyService.redeemPoints(userId, request.rewardId()));
    }

    /**
     * Get redeemed rewards for a user
     * GET /api/loyalty/{userId}/redeemed
     */
    @GetMapping("/{userId}/redeemed")
    public ResponseEntity<Page<RedeemedRewardResponse>> getRedeemedRewards(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(loyaltyService.getRedeemedRewards(userId, pageable));
    }

    /**
     * Get active coupons for a user
     * GET /api/loyalty/{userId}/coupons
     */
    @GetMapping("/{userId}/coupons")
    public ResponseEntity<List<RedeemedRewardResponse>> getActiveCoupons(@PathVariable Long userId) {
        return ResponseEntity.ok(loyaltyService.getActiveCoupons(userId));
    }

    /**
     * Earn points from a ride (called by booking service)
     * POST /api/loyalty/earn
     */
    @PostMapping("/earn")
    public ResponseEntity<PointsTransactionResponse> earnPoints(
            @Valid @RequestBody EarnPointsRequest request) {
        return ResponseEntity.ok(loyaltyService.earnPoints(
                request.userId(), request.rideId(), request.fareAmount(), request.isPoolRide()
        ));
    }

    /**
     * Award pool creator bonus (called when co-passengers complete a shared ride)
     * POST /api/loyalty/pool-creator-bonus
     */
    @PostMapping("/pool-creator-bonus")
    public ResponseEntity<PointsTransactionResponse> poolCreatorBonus(
            @RequestParam Long creatorUserId,
            @RequestParam Long rideId,
            @RequestParam int coPassengerCount) {
        return ResponseEntity.ok(loyaltyService.earnPoolCreatorBonus(creatorUserId, rideId, coPassengerCount));
    }

    /**
     * Pay with loyalty points (1 point = ₹1 discount)
     * POST /api/loyalty/pay-with-points
     */
    @PostMapping("/pay-with-points")
    public ResponseEntity<PayWithPointsResponse> payWithPoints(
            @Valid @RequestBody PayWithPointsRequest request) {
        return ResponseEntity.ok(loyaltyService.payWithPoints(
                request.userId(), request.pointsToUse(), request.rideId()
        ));
    }

    /**
     * Use a coupon code
     * POST /api/loyalty/use-coupon
     */
    @PostMapping("/use-coupon")
    public ResponseEntity<RedeemedRewardResponse> useCoupon(
            @RequestParam String code,
            @RequestParam Long userId,
            @RequestParam Long rideId) {
        return ResponseEntity.ok(loyaltyService.useCoupon(code, userId, rideId));
    }

    /**
     * Get available points packages
     * GET /api/loyalty/points-packages
     */
    @GetMapping("/points-packages")
    public ResponseEntity<List<PointsPackageResponse>> getPointsPackages() {
        return ResponseEntity.ok(loyaltyService.getPointsPackages());
    }

    /**
     * Initiate points purchase
     * POST /api/loyalty/buy-points
     */
    @PostMapping("/buy-points")
    public ResponseEntity<BuyPointsResponse> buyPoints(
            @Valid @RequestBody BuyPointsRequest request) {
        return ResponseEntity.ok(loyaltyService.initiateBuyPoints(request.userId(), request.packageId()));
    }

    /**
     * Complete points purchase after payment
     * POST /api/loyalty/buy-points/complete
     */
    @PostMapping("/buy-points/complete")
    public ResponseEntity<PointsTransactionResponse> completeBuyPoints(
            @RequestParam String orderId) {
        return ResponseEntity.ok(loyaltyService.completeBuyPoints(orderId));
    }

    /**
     * Get loyalty program statistics (for admin)
     * GET /api/loyalty/stats
     */
    @GetMapping("/stats")
    public ResponseEntity<LoyaltyStatsResponse> getLoyaltyStats() {
        return ResponseEntity.ok(loyaltyService.getLoyaltyStats());
    }
}

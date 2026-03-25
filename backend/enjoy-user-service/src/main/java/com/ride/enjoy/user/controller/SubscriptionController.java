package com.ride.enjoy.user.controller;

import com.ride.enjoy.user.dto.*;
import com.ride.enjoy.user.service.SubscriptionService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/subscriptions")
public class SubscriptionController {

    private final SubscriptionService subscriptionService;

    public SubscriptionController(SubscriptionService subscriptionService) {
        this.subscriptionService = subscriptionService;
    }

    @GetMapping("/plans")
    public ResponseEntity<List<SubscriptionPlanResponse>> getAvailablePlans() {
        return ResponseEntity.ok(subscriptionService.getAvailablePlans());
    }

    @GetMapping("/plans/{planId}")
    public ResponseEntity<SubscriptionPlanResponse> getPlanById(@PathVariable Long planId) {
        return ResponseEntity.ok(subscriptionService.getPlanById(planId));
    }

    @PostMapping("/subscribe")
    public ResponseEntity<UserSubscriptionResponse> subscribeToPlan(
            @RequestParam Long userId,
            @Valid @RequestBody SubscribeRequest request) {
        return ResponseEntity.ok(subscriptionService.subscribeToPlan(userId, request));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<UserSubscriptionResponse> getUserSubscription(@PathVariable Long userId) {
        UserSubscriptionResponse subscription = subscriptionService.getUserSubscription(userId);
        if (subscription == null) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(subscription);
    }

    @GetMapping("/user/{userId}/history")
    public ResponseEntity<List<UserSubscriptionResponse>> getUserSubscriptionHistory(
            @PathVariable Long userId) {
        return ResponseEntity.ok(subscriptionService.getUserSubscriptionHistory(userId));
    }

    @PostMapping("/cancel")
    public ResponseEntity<UserSubscriptionResponse> cancelSubscription(@RequestParam Long userId) {
        return ResponseEntity.ok(subscriptionService.cancelSubscription(userId));
    }

    @GetMapping("/benefits/{userId}")
    public ResponseEntity<SubscriptionBenefitsResponse> getActiveBenefits(@PathVariable Long userId) {
        return ResponseEntity.ok(subscriptionService.getActiveSubscriptionBenefits(userId));
    }

    @PostMapping("/apply-discount")
    public ResponseEntity<DiscountResponse> applySubscriptionDiscount(
            @RequestParam Long userId,
            @RequestParam BigDecimal rideAmount) {
        return ResponseEntity.ok(subscriptionService.applySubscriptionDiscount(userId, rideAmount));
    }

    @GetMapping("/status/{userId}")
    public ResponseEntity<Map<String, Boolean>> checkSubscriptionStatus(@PathVariable Long userId) {
        boolean hasActiveSubscription = subscriptionService.checkSubscriptionStatus(userId);
        return ResponseEntity.ok(Map.of("hasActiveSubscription", hasActiveSubscription));
    }

    @PatchMapping("/auto-renew")
    public ResponseEntity<Void> updateAutoRenew(
            @RequestParam Long userId,
            @RequestParam boolean autoRenew) {
        subscriptionService.updateAutoRenew(userId, autoRenew);
        return ResponseEntity.ok().build();
    }

    // Admin endpoints
    @GetMapping("/admin/stats")
    public ResponseEntity<Map<String, Object>> getSubscriptionStats() {
        long totalActive = subscriptionService.getTotalActiveSubscriptions();
        List<Object[]> statsByPlan = subscriptionService.getSubscriptionStatsByPlan();

        return ResponseEntity.ok(Map.of(
            "totalActiveSubscriptions", totalActive,
            "subscriptionsByPlan", statsByPlan
        ));
    }
}

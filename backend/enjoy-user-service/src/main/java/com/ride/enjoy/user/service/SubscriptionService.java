package com.ride.enjoy.user.service;

import com.ride.enjoy.user.dto.*;
import com.ride.enjoy.user.entity.SubscriptionPlan;
import com.ride.enjoy.user.entity.User;
import com.ride.enjoy.user.entity.UserSubscription;
import com.ride.enjoy.user.enums.SubscriptionStatus;
import com.ride.enjoy.user.exception.UserNotFoundException;
import com.ride.enjoy.user.repository.SubscriptionPlanRepository;
import com.ride.enjoy.user.repository.UserRepository;
import com.ride.enjoy.user.repository.UserSubscriptionRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

@Service
public class SubscriptionService {

    private final SubscriptionPlanRepository planRepository;
    private final UserSubscriptionRepository subscriptionRepository;
    private final UserRepository userRepository;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    public SubscriptionService(SubscriptionPlanRepository planRepository,
                               UserSubscriptionRepository subscriptionRepository,
                               UserRepository userRepository,
                               KafkaTemplate<String, Object> kafkaTemplate) {
        this.planRepository = planRepository;
        this.subscriptionRepository = subscriptionRepository;
        this.userRepository = userRepository;
        this.kafkaTemplate = kafkaTemplate;
    }

    @PostConstruct
    public void initializeSamplePlans() {
        if (planRepository.count() == 0) {
            createSamplePlans();
        }
    }

    private void createSamplePlans() {
        // Basic Plan
        SubscriptionPlan basic = new SubscriptionPlan();
        basic.setName("Basic");
        basic.setDescription("Perfect for occasional riders - enjoy 5% off on every ride");
        basic.setPrice(new BigDecimal("199.00"));
        basic.setDurationDays(30);
        basic.setRidesIncluded(0);
        basic.setDiscountPercent(new BigDecimal("5.00"));
        basic.setFeatures(List.of(
            "5% discount on all rides",
            "Priority customer support",
            "Early access to new features"
        ));
        basic.setPriorityBooking(false);
        basic.setIsActive(true);
        planRepository.save(basic);

        // Plus Plan
        SubscriptionPlan plus = new SubscriptionPlan();
        plus.setName("Plus");
        plus.setDescription("Great value for regular commuters - 10% off plus 5 free rides");
        plus.setPrice(new BigDecimal("499.00"));
        plus.setDurationDays(30);
        plus.setRidesIncluded(5);
        plus.setDiscountPercent(new BigDecimal("10.00"));
        plus.setFeatures(List.of(
            "10% discount on all rides",
            "5 free rides per month",
            "Priority customer support",
            "No surge pricing up to 1.5x",
            "Early access to new features"
        ));
        plus.setPriorityBooking(false);
        plus.setIsActive(true);
        planRepository.save(plus);

        // Premium Plan
        SubscriptionPlan premium = new SubscriptionPlan();
        premium.setName("Premium");
        premium.setDescription("Ultimate benefits for power users - 15% off, 15 free rides & priority booking");
        premium.setPrice(new BigDecimal("999.00"));
        premium.setDurationDays(30);
        premium.setRidesIncluded(15);
        premium.setDiscountPercent(new BigDecimal("15.00"));
        premium.setFeatures(List.of(
            "15% discount on all rides",
            "15 free rides per month",
            "Priority booking",
            "Priority customer support",
            "No surge pricing up to 2x",
            "Free ride cancellation",
            "Exclusive member-only offers",
            "Early access to new features"
        ));
        premium.setPriorityBooking(true);
        premium.setIsActive(true);
        planRepository.save(premium);
    }

    public List<SubscriptionPlanResponse> getAvailablePlans() {
        return planRepository.findByIsActiveTrueOrderByPriceAsc()
                .stream()
                .map(this::mapToPlanResponse)
                .toList();
    }

    public SubscriptionPlanResponse getPlanById(Long planId) {
        SubscriptionPlan plan = planRepository.findById(planId)
                .orElseThrow(() -> new RuntimeException("Subscription plan not found: " + planId));
        return mapToPlanResponse(plan);
    }

    @Transactional
    public UserSubscriptionResponse subscribeToPlan(Long userId, SubscribeRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException("User not found: " + userId));

        SubscriptionPlan plan = planRepository.findById(request.planId())
                .orElseThrow(() -> new RuntimeException("Subscription plan not found: " + request.planId()));

        // Check if user already has an active subscription
        Optional<UserSubscription> existingSubscription = subscriptionRepository
                .findActiveSubscription(userId, LocalDateTime.now());

        if (existingSubscription.isPresent()) {
            throw new RuntimeException("User already has an active subscription. Please cancel it first or wait for it to expire.");
        }

        UserSubscription subscription = new UserSubscription();
        subscription.setUser(user);
        subscription.setPlan(plan);
        subscription.setStartDate(LocalDateTime.now());
        subscription.setEndDate(LocalDateTime.now().plusDays(plan.getDurationDays()));
        subscription.setStatus(SubscriptionStatus.ACTIVE);
        subscription.setRidesUsed(0);
        subscription.setAutoRenew(request.autoRenew() != null ? request.autoRenew() : false);
        subscription.setPaymentId(request.paymentId());

        UserSubscription saved = subscriptionRepository.save(subscription);

        // Send Kafka event
        kafkaTemplate.send("subscription-events", "subscription.created",
                mapToSubscriptionResponse(saved));

        return mapToSubscriptionResponse(saved);
    }

    @Transactional
    public UserSubscriptionResponse cancelSubscription(Long userId) {
        UserSubscription subscription = subscriptionRepository
                .findActiveSubscription(userId, LocalDateTime.now())
                .orElseThrow(() -> new RuntimeException("No active subscription found for user: " + userId));

        subscription.setStatus(SubscriptionStatus.CANCELLED);
        subscription.setCancelledAt(LocalDateTime.now());
        subscription.setAutoRenew(false);

        UserSubscription saved = subscriptionRepository.save(subscription);

        // Send Kafka event
        kafkaTemplate.send("subscription-events", "subscription.cancelled",
                mapToSubscriptionResponse(saved));

        return mapToSubscriptionResponse(saved);
    }

    public UserSubscriptionResponse getUserSubscription(Long userId) {
        UserSubscription subscription = subscriptionRepository
                .findActiveSubscription(userId, LocalDateTime.now())
                .orElse(null);

        if (subscription == null) {
            return null;
        }

        return mapToSubscriptionResponse(subscription);
    }

    public List<UserSubscriptionResponse> getUserSubscriptionHistory(Long userId) {
        return subscriptionRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::mapToSubscriptionResponse)
                .toList();
    }

    public SubscriptionBenefitsResponse getActiveSubscriptionBenefits(Long userId) {
        Optional<UserSubscription> subscriptionOpt = subscriptionRepository
                .findActiveSubscription(userId, LocalDateTime.now());

        if (subscriptionOpt.isEmpty()) {
            return new SubscriptionBenefitsResponse(
                false, null, null, null, false, Collections.emptyList(), null
            );
        }

        UserSubscription subscription = subscriptionOpt.get();
        SubscriptionPlan plan = subscription.getPlan();

        Integer freeRidesRemaining = null;
        if (plan.getRidesIncluded() != null && plan.getRidesIncluded() > 0) {
            freeRidesRemaining = Math.max(0, plan.getRidesIncluded() - subscription.getRidesUsed());
        }

        return new SubscriptionBenefitsResponse(
            true,
            plan.getName(),
            plan.getDiscountPercent(),
            freeRidesRemaining,
            plan.getPriorityBooking(),
            plan.getFeatures(),
            subscription.getEndDate()
        );
    }

    @Transactional
    public DiscountResponse applySubscriptionDiscount(Long userId, BigDecimal rideAmount) {
        Optional<UserSubscription> subscriptionOpt = subscriptionRepository
                .findActiveSubscription(userId, LocalDateTime.now());

        if (subscriptionOpt.isEmpty()) {
            return new DiscountResponse(
                false, rideAmount, BigDecimal.ZERO, rideAmount, false,
                "No active subscription"
            );
        }

        UserSubscription subscription = subscriptionOpt.get();
        SubscriptionPlan plan = subscription.getPlan();

        // Check if user has free rides remaining
        if (plan.getRidesIncluded() != null && plan.getRidesIncluded() > 0) {
            int ridesRemaining = plan.getRidesIncluded() - subscription.getRidesUsed();
            if (ridesRemaining > 0) {
                subscription.setRidesUsed(subscription.getRidesUsed() + 1);
                subscriptionRepository.save(subscription);

                return new DiscountResponse(
                    true, rideAmount, rideAmount, BigDecimal.ZERO, true,
                    "Free ride applied! " + (ridesRemaining - 1) + " free rides remaining"
                );
            }
        }

        // Apply percentage discount
        BigDecimal discountPercent = plan.getDiscountPercent();
        if (discountPercent != null && discountPercent.compareTo(BigDecimal.ZERO) > 0) {
            BigDecimal discountAmount = rideAmount
                    .multiply(discountPercent)
                    .divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);
            BigDecimal finalAmount = rideAmount.subtract(discountAmount);

            return new DiscountResponse(
                true, rideAmount, discountAmount, finalAmount, false,
                plan.getName() + " subscription: " + discountPercent + "% discount applied"
            );
        }

        return new DiscountResponse(
            false, rideAmount, BigDecimal.ZERO, rideAmount, false,
            "No discount available"
        );
    }

    public boolean checkSubscriptionStatus(Long userId) {
        return subscriptionRepository.findActiveSubscription(userId, LocalDateTime.now()).isPresent();
    }

    @Transactional
    public void updateAutoRenew(Long userId, boolean autoRenew) {
        UserSubscription subscription = subscriptionRepository
                .findActiveSubscription(userId, LocalDateTime.now())
                .orElseThrow(() -> new RuntimeException("No active subscription found for user: " + userId));

        subscription.setAutoRenew(autoRenew);
        subscriptionRepository.save(subscription);
    }

    // Admin methods
    public long getTotalActiveSubscriptions() {
        return subscriptionRepository.countActiveSubscriptions(LocalDateTime.now());
    }

    public List<Object[]> getSubscriptionStatsByPlan() {
        return subscriptionRepository.countActiveSubscriptionsGroupByPlan(LocalDateTime.now());
    }

    private SubscriptionPlanResponse mapToPlanResponse(SubscriptionPlan plan) {
        return new SubscriptionPlanResponse(
            plan.getId(),
            plan.getName(),
            plan.getDescription(),
            plan.getPrice(),
            plan.getDurationDays(),
            plan.getRidesIncluded(),
            plan.getDiscountPercent(),
            plan.getFeatures(),
            plan.getPriorityBooking(),
            plan.getIsActive()
        );
    }

    private UserSubscriptionResponse mapToSubscriptionResponse(UserSubscription subscription) {
        Integer ridesRemaining = null;
        SubscriptionPlan plan = subscription.getPlan();
        if (plan.getRidesIncluded() != null && plan.getRidesIncluded() > 0) {
            ridesRemaining = Math.max(0, plan.getRidesIncluded() - subscription.getRidesUsed());
        }

        return new UserSubscriptionResponse(
            subscription.getId(),
            subscription.getUser().getId(),
            mapToPlanResponse(plan),
            subscription.getStartDate(),
            subscription.getEndDate(),
            subscription.getStatus(),
            subscription.getRidesUsed(),
            ridesRemaining,
            subscription.getAutoRenew(),
            subscription.getCreatedAt()
        );
    }
}

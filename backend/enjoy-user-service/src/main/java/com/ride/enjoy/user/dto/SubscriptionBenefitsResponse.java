package com.ride.enjoy.user.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record SubscriptionBenefitsResponse(
    boolean hasActiveSubscription,
    String planName,
    BigDecimal discountPercent,
    Integer freeRidesRemaining,
    Boolean priorityBooking,
    List<String> features,
    LocalDateTime expiresAt
) {}

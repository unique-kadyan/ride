package com.ride.enjoy.user.dto;

import com.ride.enjoy.user.enums.SubscriptionStatus;
import java.time.LocalDateTime;

public record UserSubscriptionResponse(
    Long id,
    Long userId,
    SubscriptionPlanResponse plan,
    LocalDateTime startDate,
    LocalDateTime endDate,
    SubscriptionStatus status,
    Integer ridesUsed,
    Integer ridesRemaining,
    Boolean autoRenew,
    LocalDateTime createdAt
) {}

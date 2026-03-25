package com.ride.enjoy.user.dto;

import com.ride.enjoy.user.enums.LoyaltyTier;

import java.time.LocalDateTime;
import java.util.List;

public record LoyaltyStatusResponse(
    Long userId,
    Integer points,
    Integer lifetimePoints,
    LoyaltyTier tier,
    String tierDisplayName,
    LocalDateTime tierExpiresAt,
    TierProgress tierProgress,
    List<TierBenefit> benefits
) {
    public record TierProgress(
        LoyaltyTier nextTier,
        Integer pointsToNextTier,
        Double progressPercentage
    ) {}

    public record TierBenefit(
        String name,
        String description,
        Boolean available
    ) {}
}

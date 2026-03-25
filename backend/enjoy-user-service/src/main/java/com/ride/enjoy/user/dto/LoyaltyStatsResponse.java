package com.ride.enjoy.user.dto;

import java.util.Map;

public record LoyaltyStatsResponse(
    Long totalMembers,
    Long totalPointsInCirculation,
    Long totalLifetimePointsEarned,
    Long pointsEarnedThisMonth,
    Long pointsRedeemedThisMonth,
    Long rewardsRedeemedThisMonth,
    Long rewardsUsedThisMonth,
    Map<String, Long> tierDistribution,
    Map<String, Long> topRewards
) {}

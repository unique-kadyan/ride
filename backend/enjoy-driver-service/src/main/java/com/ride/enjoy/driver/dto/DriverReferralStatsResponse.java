package com.ride.enjoy.driver.dto;

import java.math.BigDecimal;

public record DriverReferralStatsResponse(
    Long driverId,
    String referralCode,
    Integer totalReferrals,
    Integer pendingReferrals,
    Integer completedReferrals,
    BigDecimal totalEarnings,
    BigDecimal pendingEarnings,
    Integer referralsToNextMilestone,
    BigDecimal nextMilestoneBonus
) {}

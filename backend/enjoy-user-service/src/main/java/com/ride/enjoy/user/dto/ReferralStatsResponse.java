package com.ride.enjoy.user.dto;

import java.math.BigDecimal;

public record ReferralStatsResponse(
    Long userId,
    String referralCode,
    Integer totalReferrals,
    Integer pendingReferrals,
    Integer completedReferrals,
    BigDecimal totalEarnings,
    BigDecimal pendingEarnings,
    Integer referralsToNextBonus,
    BigDecimal nextBonusAmount
) {}

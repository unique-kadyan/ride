package com.ride.enjoy.user.dto;

import java.util.List;

public record ReferralHistoryResponse(
    List<ReferralResponse> referrals,
    List<ReferralRewardResponse> rewards,
    ReferralStatsResponse stats
) {}

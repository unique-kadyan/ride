package com.ride.enjoy.user.dto;

import jakarta.validation.constraints.NotNull;

public record RedeemRewardRequest(
    @NotNull(message = "Reward ID is required")
    Long rewardId
) {}

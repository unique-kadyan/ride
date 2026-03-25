package com.ride.enjoy.user.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ApplyReferralRequest(
    @NotNull(message = "User ID is required")
    Long userId,

    @NotBlank(message = "Referral code is required")
    String referralCode
) {}

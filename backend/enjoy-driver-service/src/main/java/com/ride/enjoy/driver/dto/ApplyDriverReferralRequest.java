package com.ride.enjoy.driver.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ApplyDriverReferralRequest(
    @NotNull(message = "Driver ID is required")
    Long driverId,

    @NotBlank(message = "Referral code is required")
    String referralCode
) {}

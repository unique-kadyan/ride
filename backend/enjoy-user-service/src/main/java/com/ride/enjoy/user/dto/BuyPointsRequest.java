package com.ride.enjoy.user.dto;

import jakarta.validation.constraints.NotNull;

public record BuyPointsRequest(
    @NotNull(message = "User ID is required") Long userId,
    @NotNull(message = "Package ID is required") Long packageId
) {}

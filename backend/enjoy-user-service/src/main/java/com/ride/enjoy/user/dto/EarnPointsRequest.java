package com.ride.enjoy.user.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record EarnPointsRequest(
    @NotNull(message = "User ID is required") Long userId,
    @NotNull(message = "Ride ID is required") Long rideId,
    @NotNull(message = "Fare amount is required") @Positive(message = "Fare amount must be positive") Double fareAmount,
    boolean isPoolRide
) {}

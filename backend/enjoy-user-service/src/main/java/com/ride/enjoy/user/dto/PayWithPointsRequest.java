package com.ride.enjoy.user.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record PayWithPointsRequest(
    @NotNull(message = "User ID is required") Long userId,
    @NotNull(message = "Points to use is required") @Positive(message = "Points must be positive") Integer pointsToUse,
    @NotNull(message = "Ride ID is required") Long rideId
) {}

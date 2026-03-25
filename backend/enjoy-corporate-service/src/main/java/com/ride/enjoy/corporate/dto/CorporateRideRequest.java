package com.ride.enjoy.corporate.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

import java.math.BigDecimal;

public record CorporateRideRequest(
    @NotNull(message = "Ride ID is required")
    Long rideId,

    @NotNull(message = "User ID is required")
    Long userId,

    String purpose,

    String projectCode,

    String costCenter,

    @PositiveOrZero(message = "Fare amount must be non-negative")
    BigDecimal fareAmount,

    String pickupAddress,

    String dropAddress
) {}

package com.ride.enjoy.corporate.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

import java.math.BigDecimal;

public record ValidateRideRequest(
    @NotNull(message = "User ID is required")
    Long userId,

    @NotNull(message = "Vehicle type is required")
    String vehicleType,

    @PositiveOrZero(message = "Estimated fare must be non-negative")
    BigDecimal estimatedFare,

    String purpose,

    String projectCode
) {}

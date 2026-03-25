package com.ride.enjoy.corporate.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;

import java.math.BigDecimal;
import java.time.LocalTime;
import java.util.List;

public record PolicyRequest(
    @PositiveOrZero(message = "Max fare per ride must be non-negative")
    BigDecimal maxFarePerRide,

    @PositiveOrZero(message = "Max fare per day must be non-negative")
    BigDecimal maxFarePerDay,

    @PositiveOrZero(message = "Max fare per month must be non-negative")
    BigDecimal maxFarePerMonth,

    @NotNull(message = "Allowed vehicle types are required")
    List<String> allowedVehicleTypes,

    LocalTime allowedStartTime,

    LocalTime allowedEndTime,

    List<String> allowedDays,

    boolean requireApproval,

    @PositiveOrZero(message = "Approval threshold must be non-negative")
    BigDecimal approvalThreshold,

    boolean requirePurpose,

    boolean allowPersonalRides,

    @Positive(message = "Max rides per day must be positive")
    int maxRidesPerDay
) {}

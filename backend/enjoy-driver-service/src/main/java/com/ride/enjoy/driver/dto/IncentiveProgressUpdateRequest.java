package com.ride.enjoy.driver.dto;

import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record IncentiveProgressUpdateRequest(
    @NotNull(message = "Driver ID is required")
    Long driverId,

    @NotNull(message = "Incentive ID is required")
    Long incentiveId,

    Integer progressIncrement,

    BigDecimal earningsAmount,

    Boolean rideCompleted,

    Boolean rideAccepted,

    Boolean rideRejected,

    Boolean isPeakHour
) {}

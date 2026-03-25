package com.ride.enjoy.driver.dto;

import com.ride.enjoy.driver.enums.IncentiveType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

public record IncentiveRequest(
    @NotBlank(message = "Name is required")
    String name,

    String description,

    @NotNull(message = "Incentive type is required")
    IncentiveType type,

    @NotNull(message = "Target is required")
    @Positive(message = "Target must be positive")
    Integer target,

    @NotNull(message = "Bonus amount is required")
    @Positive(message = "Bonus amount must be positive")
    BigDecimal bonusAmount,

    BigDecimal multiplier,

    @NotNull(message = "Start date is required")
    LocalDate startDate,

    @NotNull(message = "End date is required")
    LocalDate endDate,

    LocalTime peakStartTime,

    LocalTime peakEndTime,

    String criteria,

    Integer maxParticipants
) {}

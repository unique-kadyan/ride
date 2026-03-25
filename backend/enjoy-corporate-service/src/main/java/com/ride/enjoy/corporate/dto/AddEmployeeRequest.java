package com.ride.enjoy.corporate.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

import java.math.BigDecimal;

public record AddEmployeeRequest(
    @NotNull(message = "User ID is required")
    Long userId,

    @NotBlank(message = "Employee ID is required")
    String employeeId,

    String email,

    String name,

    String department,

    String designation,

    @PositiveOrZero(message = "Monthly ride limit must be non-negative")
    BigDecimal monthlyRideLimit
) {}

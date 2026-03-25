package com.ride.enjoy.driver.dto;

import com.ride.enjoy.driver.enums.IncentiveStatus;
import com.ride.enjoy.driver.enums.IncentiveType;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record IncentiveResponse(
    Long id,
    IncentiveType type,
    String title,
    String description,
    Integer targetValue,
    Integer currentValue,
    Double progressPercentage,
    BigDecimal bonusAmount,
    LocalDate startDate,
    LocalDate endDate,
    IncentiveStatus status,
    Boolean isCompleted,
    LocalDateTime completedAt,
    LocalDateTime claimedAt,
    Integer daysRemaining
) {}

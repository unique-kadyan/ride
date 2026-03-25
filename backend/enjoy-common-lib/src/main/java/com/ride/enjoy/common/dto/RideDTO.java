package com.ride.enjoy.common.dto;

import com.ride.enjoy.common.enums.RideStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record RideDTO(
    Long id,
    Long userId,
    Long driverId,
    RideStatus status,
    Double pickupLat,
    Double pickupLng,
    String pickupAddress,
    Double dropLat,
    Double dropLng,
    String dropAddress,
    BigDecimal fare,
    BigDecimal distance,
    Integer estimatedDuration,
    LocalDateTime createdAt,
    LocalDateTime startedAt,
    LocalDateTime completedAt
) {}

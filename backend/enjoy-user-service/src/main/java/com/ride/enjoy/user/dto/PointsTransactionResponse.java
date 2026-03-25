package com.ride.enjoy.user.dto;

import com.ride.enjoy.user.enums.PointsTransactionType;

import java.time.LocalDateTime;

public record PointsTransactionResponse(
    Long id,
    PointsTransactionType type,
    Integer points,
    Long rideId,
    String description,
    LocalDateTime createdAt
) {}

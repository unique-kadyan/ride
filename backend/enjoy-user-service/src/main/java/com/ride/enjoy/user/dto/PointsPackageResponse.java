package com.ride.enjoy.user.dto;

import java.math.BigDecimal;

public record PointsPackageResponse(
    Long id,
    String name,
    Integer points,
    BigDecimal price,
    Integer bonusPoints,
    Integer totalPoints,
    String description
) {}

package com.ride.enjoy.user.dto;

public record PayWithPointsResponse(
    Integer pointsUsed,
    Double discountAmount,
    Integer remainingPoints
) {}

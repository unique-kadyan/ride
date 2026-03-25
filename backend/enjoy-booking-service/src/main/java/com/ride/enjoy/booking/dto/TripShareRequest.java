package com.ride.enjoy.booking.dto;

import jakarta.validation.constraints.NotNull;

public record TripShareRequest(
    @NotNull Long rideId,
    @NotNull Long userId,
    String contactPhone,
    String contactName,
    String contactEmail,
    Integer expirationHours
) {}

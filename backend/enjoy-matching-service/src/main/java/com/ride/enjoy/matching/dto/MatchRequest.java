package com.ride.enjoy.matching.dto;

import jakarta.validation.constraints.NotNull;

public record MatchRequest(
    @NotNull String rideId,
    @NotNull Double pickupLatitude,
    @NotNull Double pickupLongitude,
    @NotNull String vehicleType,
    Double maxRadiusKm
) {}

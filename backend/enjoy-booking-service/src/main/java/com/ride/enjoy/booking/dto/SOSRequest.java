package com.ride.enjoy.booking.dto;

import jakarta.validation.constraints.NotNull;

public record SOSRequest(
    @NotNull Long rideId,
    @NotNull Long userId,
    @NotNull Double latitude,
    @NotNull Double longitude,
    String address,
    boolean notifyPolice,
    boolean notifyContacts
) {}

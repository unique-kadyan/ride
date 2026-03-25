package com.ride.enjoy.tracking.dto;

import jakarta.validation.constraints.NotNull;
import java.time.Instant;
import java.util.UUID;

public record LocationUpdateDTO(
    @NotNull UUID driverId,
    @NotNull Double latitude,
    @NotNull Double longitude,
    Double heading,
    Double speed,
    Double accuracy,
    Instant timestamp,
    UUID activeRideId,
    Boolean isOnTrip,
    Boolean isOnPoolRide
) {
    public LocationUpdateDTO {
        if (timestamp == null) {
            timestamp = Instant.now();
        }
    }
}

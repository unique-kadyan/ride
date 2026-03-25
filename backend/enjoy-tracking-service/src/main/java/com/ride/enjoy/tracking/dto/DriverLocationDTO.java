package com.ride.enjoy.tracking.dto;

import java.time.Instant;
import java.util.UUID;

public record DriverLocationDTO(
    UUID driverId,
    Double latitude,
    Double longitude,
    Double heading,
    Double speed,
    Instant timestamp,
    UUID activeRideId,
    Integer etaSeconds,
    Boolean isOnPoolRide
) {}

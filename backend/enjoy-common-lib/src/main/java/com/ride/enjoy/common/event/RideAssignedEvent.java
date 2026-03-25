package com.ride.enjoy.common.event;

import java.time.Instant;

public record RideAssignedEvent(
    String rideId,
    String driverId,
    String userId,
    double[] driverLocation,
    int estimatedArrivalMinutes,
    Instant timestamp
) {}

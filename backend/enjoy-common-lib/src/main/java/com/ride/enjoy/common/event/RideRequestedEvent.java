package com.ride.enjoy.common.event;

import java.math.BigDecimal;
import java.time.Instant;

public record RideRequestedEvent(
    String rideId,
    String userId,
    double[] pickup,
    double[] drop,
    String vehicleType,
    BigDecimal estimatedFare,
    Instant timestamp
) {}

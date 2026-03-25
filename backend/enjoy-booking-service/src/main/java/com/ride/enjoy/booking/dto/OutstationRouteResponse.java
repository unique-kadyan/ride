package com.ride.enjoy.booking.dto;

import java.math.BigDecimal;

public record OutstationRouteResponse(
    Long id,
    String fromCity,
    String toCity,
    Double fromLatitude,
    Double fromLongitude,
    Double toLatitude,
    Double toLongitude,
    BigDecimal distance,
    Integer estimatedDuration,
    BigDecimal basePrice,
    boolean popular,
    String imageUrl,
    String description
) {}

package com.ride.enjoy.pricing.dto;

import com.ride.enjoy.common.enums.VehicleType;
import java.math.BigDecimal;

public record FareEstimateResponse(
    VehicleType vehicleType,
    BigDecimal baseFare,
    BigDecimal distanceFare,
    BigDecimal timeFare,
    BigDecimal bookingFee,
    BigDecimal surgeMultiplier,
    BigDecimal subtotal,
    BigDecimal discount,
    BigDecimal totalFare,
    Double distanceKm,
    Integer estimatedDurationMinutes,
    String promoCodeApplied
) {}

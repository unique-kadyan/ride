package com.ride.enjoy.pricing.dto;

import com.ride.enjoy.common.enums.VehicleType;
import jakarta.validation.constraints.NotNull;

public record FareEstimateRequest(
    @NotNull Double pickupLatitude,
    @NotNull Double pickupLongitude,
    @NotNull Double dropLatitude,
    @NotNull Double dropLongitude,
    @NotNull VehicleType vehicleType,
    String promoCode
) {}

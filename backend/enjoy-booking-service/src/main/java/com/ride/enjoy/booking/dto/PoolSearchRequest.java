package com.ride.enjoy.booking.dto;

import com.ride.enjoy.common.enums.VehicleType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record PoolSearchRequest(
    @NotNull Long userId,
    @NotNull Double pickupLatitude,
    @NotNull Double pickupLongitude,
    @NotBlank String pickupAddress,
    @NotNull Double dropLatitude,
    @NotNull Double dropLongitude,
    @NotBlank String dropAddress,
    VehicleType vehicleType
) {}

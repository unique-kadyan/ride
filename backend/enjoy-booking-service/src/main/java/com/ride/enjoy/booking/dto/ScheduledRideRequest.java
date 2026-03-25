package com.ride.enjoy.booking.dto;

import com.ride.enjoy.common.enums.PaymentMethod;
import com.ride.enjoy.common.enums.VehicleType;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

public record ScheduledRideRequest(
    @NotNull Long userId,
    @NotNull VehicleType vehicleType,
    @NotNull Double pickupLatitude,
    @NotNull Double pickupLongitude,
    @NotBlank String pickupAddress,
    @NotNull Double dropLatitude,
    @NotNull Double dropLongitude,
    @NotBlank String dropAddress,
    @NotNull @Future LocalDateTime scheduledPickupTime,
    PaymentMethod paymentMethod,
    String promoCode
) {}

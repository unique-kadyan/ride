package com.ride.enjoy.booking.dto;

import com.ride.enjoy.common.enums.PaymentMethod;
import com.ride.enjoy.common.enums.VehicleType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

public record RentalBookingRequest(
    @NotNull Long userId,
    @NotNull Long packageId,
    @NotNull VehicleType vehicleType,
    @NotNull Double pickupLatitude,
    @NotNull Double pickupLongitude,
    @NotBlank String pickupAddress,
    @NotNull LocalDateTime scheduledStartTime,
    PaymentMethod paymentMethod,
    String promoCode
) {}

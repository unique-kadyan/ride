package com.ride.enjoy.booking.dto;

import com.ride.enjoy.common.enums.PaymentMethod;
import com.ride.enjoy.common.enums.VehicleType;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

public record MultiStopRideRequest(
    @NotNull Long userId,
    @NotNull VehicleType vehicleType,
    @NotNull Double pickupLatitude,
    @NotNull Double pickupLongitude,
    @NotBlank String pickupAddress,
    @NotNull Double dropLatitude,
    @NotNull Double dropLongitude,
    @NotBlank String dropAddress,
    @NotEmpty @Size(max = 3, message = "Maximum 3 stops allowed")
    @Valid List<RideStopRequest> stops,
    PaymentMethod paymentMethod,
    String promoCode
) {}

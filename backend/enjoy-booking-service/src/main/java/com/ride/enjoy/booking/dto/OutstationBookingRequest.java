package com.ride.enjoy.booking.dto;

import com.ride.enjoy.booking.enums.TripType;
import com.ride.enjoy.common.enums.PaymentMethod;
import com.ride.enjoy.common.enums.VehicleType;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record OutstationBookingRequest(
    @NotNull Long userId,
    Long routeId, // Optional - if using predefined route
    String fromCity,
    String toCity,
    Double fromLatitude,
    Double fromLongitude,
    Double toLatitude,
    Double toLongitude,
    String pickupAddress,
    String dropAddress,
    @NotNull TripType tripType,
    @NotNull VehicleType vehicleType,
    @NotNull @Future LocalDate departureDate,
    LocalDate returnDate, // Required for ROUND_TRIP
    @Min(1) Integer passengers,
    PaymentMethod paymentMethod,
    String promoCode,
    String specialInstructions
) {}

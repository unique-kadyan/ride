package com.ride.enjoy.booking.dto;

import com.ride.enjoy.booking.enums.TripType;
import com.ride.enjoy.common.enums.VehicleType;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;

public record OutstationFareEstimateRequest(
    Long routeId, // Optional - if using predefined route
    BigDecimal distance, // Required if routeId not provided
    @NotNull TripType tripType,
    @NotNull VehicleType vehicleType,
    @NotNull LocalDate departureDate,
    LocalDate returnDate, // Required for ROUND_TRIP
    boolean includeNightCharge
) {}

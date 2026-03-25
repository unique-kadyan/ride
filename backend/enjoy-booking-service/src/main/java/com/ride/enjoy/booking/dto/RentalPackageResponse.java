package com.ride.enjoy.booking.dto;

import com.ride.enjoy.common.enums.VehicleType;

import java.math.BigDecimal;

public record RentalPackageResponse(
    Long id,
    String name,
    Integer hours,
    Integer kilometers,
    BigDecimal basePrice,
    BigDecimal extraHourRate,
    BigDecimal extraKmRate,
    VehicleType vehicleType,
    boolean active
) {}

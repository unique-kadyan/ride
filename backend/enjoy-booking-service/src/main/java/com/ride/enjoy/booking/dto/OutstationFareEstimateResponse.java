package com.ride.enjoy.booking.dto;

import com.ride.enjoy.booking.enums.TripType;
import com.ride.enjoy.common.enums.VehicleType;

import java.math.BigDecimal;
import java.util.List;

public record OutstationFareEstimateResponse(
    TripType tripType,
    VehicleType vehicleType,
    BigDecimal distance,
    int tripDays,
    OutstationFareBreakdown fareBreakdown,
    List<String> inclusions,
    List<String> exclusions,
    String note
) {}

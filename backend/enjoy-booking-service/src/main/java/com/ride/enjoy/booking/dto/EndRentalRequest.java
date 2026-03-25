package com.ride.enjoy.booking.dto;

import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record EndRentalRequest(
    @NotNull Integer actualHours,
    @NotNull BigDecimal actualKms,
    Double endLatitude,
    Double endLongitude,
    String endAddress
) {}

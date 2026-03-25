package com.ride.enjoy.booking.dto;

import com.ride.enjoy.booking.entity.RideStop.StopStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record RideStopResponse(
    Long id,
    Long rideId,
    Integer stopOrder,
    Double latitude,
    Double longitude,
    String address,
    Integer waitTimeMinutes,
    Integer estimatedWaitMinutes,
    LocalDateTime arrivedAt,
    LocalDateTime departedAt,
    StopStatus status,
    BigDecimal waitTimeCharge,
    String notes
) {}

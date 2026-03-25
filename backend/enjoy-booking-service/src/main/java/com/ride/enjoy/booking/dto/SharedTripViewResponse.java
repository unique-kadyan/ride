package com.ride.enjoy.booking.dto;

import com.ride.enjoy.common.enums.RideStatus;
import java.time.LocalDateTime;

public record SharedTripViewResponse(
    Long rideId,
    RideStatus status,
    String pickupAddress,
    String dropAddress,
    Double currentLatitude,
    Double currentLongitude,
    String driverName,
    String vehicleNumber,
    String vehicleModel,
    Double driverRating,
    Integer estimatedArrivalMinutes,
    LocalDateTime sharedAt,
    String sharerName
) {}

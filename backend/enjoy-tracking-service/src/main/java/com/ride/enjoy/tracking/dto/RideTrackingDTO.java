package com.ride.enjoy.tracking.dto;

import java.time.Instant;
import java.util.UUID;

public record RideTrackingDTO(
    UUID rideId,
    UUID driverId,
    String driverName,
    String driverPhoto,
    String vehicleNumber,
    String vehicleModel,
    Double driverRating,
    Double driverLatitude,
    Double driverLongitude,
    Double driverHeading,
    Double pickupLatitude,
    Double pickupLongitude,
    Double dropLatitude,
    Double dropLongitude,
    Integer etaSeconds,
    String rideStatus,
    Instant lastUpdated
) {}

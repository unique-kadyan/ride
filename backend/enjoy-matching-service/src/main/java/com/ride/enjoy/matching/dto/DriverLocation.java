package com.ride.enjoy.matching.dto;

import java.time.LocalDateTime;

public record DriverLocation(
    Long driverId,
    Double latitude,
    Double longitude,
    Double rating,
    Integer totalRides,
    String vehicleType,
    LocalDateTime lastUpdate
) {}

package com.ride.enjoy.matching.dto;

public record MatchedDriver(
    Long driverId,
    Double distanceKm,
    Integer estimatedArrivalMinutes,
    Double rating,
    Double score
) {}

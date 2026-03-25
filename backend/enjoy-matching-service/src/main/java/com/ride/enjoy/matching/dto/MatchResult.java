package com.ride.enjoy.matching.dto;

import java.util.List;

public record MatchResult(
    String rideId,
    List<MatchedDriver> matchedDrivers,
    boolean success,
    String message
) {}

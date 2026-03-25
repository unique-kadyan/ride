package com.ride.enjoy.booking.dto;

import java.math.BigDecimal;
import java.util.List;

public record PoolSearchResponse(
    // Available pools to join
    List<PoolRideResponse> availablePools,

    // Fare estimates
    BigDecimal regularFare,
    BigDecimal poolFareMin,
    BigDecimal poolFareMax,
    BigDecimal estimatedSavingsMin,
    BigDecimal estimatedSavingsMax,

    // Discount range
    BigDecimal minDiscountPercentage,
    BigDecimal maxDiscountPercentage,

    // Can create new pool if no matches found
    boolean canCreateNewPool,

    // Estimated wait time for pool match (in minutes)
    Integer estimatedMatchTimeMinutes,

    // Estimated bonus points for sharing (2x pool ride bonus)
    Integer estimatedBonusPoints,

    // Number of nearby cabs currently in shared/pool mode
    Integer nearbyCabsInSharedMode
) {}

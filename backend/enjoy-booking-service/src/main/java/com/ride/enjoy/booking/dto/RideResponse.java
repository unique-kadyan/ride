package com.ride.enjoy.booking.dto;

import com.ride.enjoy.common.enums.PaymentMethod;
import com.ride.enjoy.common.enums.RideStatus;
import com.ride.enjoy.common.enums.VehicleType;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record RideResponse(
    Long id,
    Long userId,
    Long driverId,
    RideStatus status,
    VehicleType vehicleType,
    Double pickupLatitude,
    Double pickupLongitude,
    String pickupAddress,
    Double dropLatitude,
    Double dropLongitude,
    String dropAddress,
    BigDecimal estimatedFare,
    BigDecimal actualFare,
    BigDecimal distance,
    Integer estimatedDuration,
    PaymentMethod paymentMethod,
    String promoCode,
    BigDecimal discount,
    LocalDateTime createdAt,
    LocalDateTime completedAt,
    boolean scheduled,
    LocalDateTime scheduledPickupTime,
    BigDecimal scheduledRidePremium,
    // Multi-stop ride fields
    boolean multiStop,
    int totalStops,
    int currentStopIndex,
    BigDecimal stopCharges,
    BigDecimal waitTimeCharges,
    List<RideStopResponse> stops,
    // Pool ride fields
    boolean poolRide,
    Long poolId,
    BigDecimal poolDiscount,
    Integer poolPickupOrder,
    Integer poolDropOrder
) {}

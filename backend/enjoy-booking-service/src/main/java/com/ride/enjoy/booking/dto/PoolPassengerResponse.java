package com.ride.enjoy.booking.dto;

import com.ride.enjoy.booking.entity.PoolPassenger;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PoolPassengerResponse(
    Long id,
    Long userId,
    String maskedName,
    Double userRating,
    String pickupAddress,
    String dropAddress,
    Double pickupLatitude,
    Double pickupLongitude,
    Double dropLatitude,
    Double dropLongitude,
    Integer pickupOrder,
    Integer dropOrder,
    BigDecimal fare,
    BigDecimal originalFare,
    BigDecimal discountAmount,
    BigDecimal discountPercentage,
    PoolPassenger.PoolPassengerStatus status,
    LocalDateTime estimatedPickupTime,
    LocalDateTime estimatedDropTime,
    LocalDateTime joinedAt
) {
    public static PoolPassengerResponse fromEntity(PoolPassenger passenger) {
        return new PoolPassengerResponse(
            passenger.getId(),
            passenger.getUserId(),
            passenger.getMaskedName(),
            passenger.getUserRating(),
            passenger.getPickupAddress(),
            passenger.getDropAddress(),
            passenger.getPickupLatitude(),
            passenger.getPickupLongitude(),
            passenger.getDropLatitude(),
            passenger.getDropLongitude(),
            passenger.getPickupOrder(),
            passenger.getDropOrder(),
            passenger.getFare(),
            passenger.getOriginalFare(),
            passenger.getDiscountAmount(),
            passenger.getDiscountPercentage(),
            passenger.getStatus(),
            passenger.getEstimatedPickupTime(),
            passenger.getEstimatedDropTime(),
            passenger.getJoinedAt()
        );
    }

    /**
     * Creates a response with masked/hidden location details for privacy.
     * Used when showing co-passengers to other users.
     */
    public static PoolPassengerResponse forCoPassenger(PoolPassenger passenger) {
        return new PoolPassengerResponse(
            passenger.getId(),
            null, // Hide actual user ID
            passenger.getMaskedName(),
            passenger.getUserRating(),
            maskAddress(passenger.getPickupAddress()),
            maskAddress(passenger.getDropAddress()),
            null, // Hide exact coordinates
            null,
            null,
            null,
            passenger.getPickupOrder(),
            passenger.getDropOrder(),
            null, // Hide fare details
            null,
            null,
            null,
            passenger.getStatus(),
            passenger.getEstimatedPickupTime(),
            passenger.getEstimatedDropTime(),
            null
        );
    }

    private static String maskAddress(String address) {
        if (address == null || address.isEmpty()) return "Unknown";
        // Extract area/locality only, hide exact address
        String[] parts = address.split(",");
        if (parts.length >= 2) {
            return parts[parts.length - 2].trim() + " area";
        }
        return "Nearby";
    }
}

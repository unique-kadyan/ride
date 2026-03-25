package com.ride.enjoy.booking.dto;

import com.ride.enjoy.booking.entity.PoolPassenger;
import com.ride.enjoy.booking.entity.PoolRide;
import com.ride.enjoy.common.enums.RideStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record PoolRideResponse(
    Long id,
    RideStatus status,
    Long driverId,
    Integer maxPassengers,
    Integer currentPassengers,
    String routePolyline,
    BigDecimal estimatedSavings,
    BigDecimal totalDistance,
    Integer estimatedDuration,
    List<PoolPassengerResponse> passengers,
    LocalDateTime createdAt,
    LocalDateTime startedAt,
    LocalDateTime completedAt,
    // Current user's specific details
    Long currentUserRideId,
    BigDecimal currentUserFare,
    BigDecimal currentUserSavings,
    BigDecimal currentUserDiscountPercentage,
    Integer currentUserPickupOrder,
    Integer currentUserDropOrder,
    // Whether the current user is the pool creator (who shared the cab)
    Boolean isCurrentUserPoolCreator,
    // Estimated bonus points for this pool ride (2x multiplier)
    Integer estimatedBonusPoints
) {
    public static PoolRideResponse fromEntity(PoolRide poolRide, Long currentUserId) {
        PoolPassenger currentUserPassenger = poolRide.getPassengers().stream()
            .filter(p -> p.getUserId().equals(currentUserId))
            .findFirst()
            .orElse(null);

        List<PoolPassengerResponse> passengerResponses = poolRide.getPassengers().stream()
            .map(p -> {
                if (p.getUserId().equals(currentUserId)) {
                    return PoolPassengerResponse.fromEntity(p);
                } else {
                    return PoolPassengerResponse.forCoPassenger(p);
                }
            })
            .toList();

        // Estimate bonus points: 2x multiplier for pool rides
        Integer estimatedBonus = currentUserPassenger != null && currentUserPassenger.getFare() != null
                ? currentUserPassenger.getFare().intValue() / 10 * 2 : null;

        return new PoolRideResponse(
            poolRide.getId(),
            poolRide.getStatus(),
            poolRide.getDriverId(),
            poolRide.getMaxPassengers(),
            poolRide.getCurrentPassengers(),
            poolRide.getRoutePolyline(),
            poolRide.getEstimatedSavings(),
            poolRide.getTotalDistance(),
            poolRide.getEstimatedDuration(),
            passengerResponses,
            poolRide.getCreatedAt(),
            poolRide.getStartedAt(),
            poolRide.getCompletedAt(),
            currentUserPassenger != null && currentUserPassenger.getRide() != null
                ? currentUserPassenger.getRide().getId() : null,
            currentUserPassenger != null ? currentUserPassenger.getFare() : null,
            currentUserPassenger != null ? currentUserPassenger.getDiscountAmount() : null,
            currentUserPassenger != null ? currentUserPassenger.getDiscountPercentage() : null,
            currentUserPassenger != null ? currentUserPassenger.getPickupOrder() : null,
            currentUserPassenger != null ? currentUserPassenger.getDropOrder() : null,
            currentUserPassenger != null ? currentUserPassenger.isPoolCreator() : null,
            estimatedBonus
        );
    }

    public static PoolRideResponse forSearch(PoolRide poolRide, BigDecimal estimatedFare,
                                              BigDecimal estimatedSavings, BigDecimal discountPercentage) {
        List<PoolPassengerResponse> passengerResponses = poolRide.getPassengers().stream()
            .map(PoolPassengerResponse::forCoPassenger)
            .toList();

        // Estimate bonus points: 2x multiplier for pool rides
        int estimatedBonus = estimatedFare.intValue() / 10 * 2;

        return new PoolRideResponse(
            poolRide.getId(),
            poolRide.getStatus(),
            null, // Hide driver ID for search
            poolRide.getMaxPassengers(),
            poolRide.getCurrentPassengers(),
            null, // Hide route for search
            estimatedSavings,
            poolRide.getTotalDistance(),
            poolRide.getEstimatedDuration(),
            passengerResponses,
            poolRide.getCreatedAt(),
            null,
            null,
            null,
            estimatedFare,
            estimatedSavings,
            discountPercentage,
            null,
            null,
            null,
            estimatedBonus
        );
    }
}

package com.ride.enjoy.booking.service;

import com.ride.enjoy.booking.dto.*;
import com.ride.enjoy.booking.entity.Ride;
import com.ride.enjoy.booking.exception.InvalidRideStateException;
import com.ride.enjoy.booking.exception.RideNotFoundException;
import com.ride.enjoy.booking.repository.RideRepository;
import com.ride.enjoy.common.enums.PaymentMethod;
import com.ride.enjoy.common.enums.RideStatus;
import com.ride.enjoy.common.event.RideRequestedEvent;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;

@Service
public class RideService {

    private final RideRepository rideRepository;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    public RideService(RideRepository rideRepository, KafkaTemplate<String, Object> kafkaTemplate) {
        this.rideRepository = rideRepository;
        this.kafkaTemplate = kafkaTemplate;
    }

    @Transactional
    public RideResponse createRide(RideRequest request) {
        // Check if user already has an active ride
        List<RideStatus> activeStatuses = List.of(
                RideStatus.REQUESTED, RideStatus.SEARCHING_DRIVER,
                RideStatus.DRIVER_ASSIGNED, RideStatus.DRIVER_ARRIVED, RideStatus.ON_TRIP
        );

        rideRepository.findByUserIdAndStatusIn(request.userId(), activeStatuses)
                .ifPresent(r -> {
                    throw new InvalidRideStateException("User already has an active ride");
                });

        Ride ride = new Ride();
        ride.setUserId(request.userId());
        ride.setVehicleType(request.vehicleType());
        ride.setPickupLatitude(request.pickupLatitude());
        ride.setPickupLongitude(request.pickupLongitude());
        ride.setPickupAddress(request.pickupAddress());
        ride.setDropLatitude(request.dropLatitude());
        ride.setDropLongitude(request.dropLongitude());
        ride.setDropAddress(request.dropAddress());
        ride.setPaymentMethod(request.paymentMethod() != null ? request.paymentMethod() : PaymentMethod.CASH);
        ride.setPromoCode(request.promoCode());
        ride.setStatus(RideStatus.REQUESTED);

        Ride savedRide = rideRepository.save(ride);

        // Publish event for matching service
        RideRequestedEvent event = new RideRequestedEvent(
                savedRide.getId().toString(),
                savedRide.getUserId().toString(),
                new double[]{savedRide.getPickupLatitude(), savedRide.getPickupLongitude()},
                new double[]{savedRide.getDropLatitude(), savedRide.getDropLongitude()},
                savedRide.getVehicleType().name(),
                savedRide.getEstimatedFare(),
                Instant.now()
        );
        kafkaTemplate.send("ride-requests", savedRide.getId().toString(), event);

        return mapToResponse(savedRide);
    }

    public RideResponse getRide(Long rideId) {
        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RideNotFoundException("Ride not found: " + rideId));
        return mapToResponse(ride);
    }

    public List<RideResponse> getUserRides(Long userId) {
        return rideRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<RideResponse> getDriverRides(Long driverId) {
        return rideRepository.findByDriverIdOrderByCreatedAtDesc(driverId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional
    public RideResponse assignDriver(Long rideId, Long driverId) {
        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RideNotFoundException("Ride not found: " + rideId));

        if (ride.getStatus() != RideStatus.REQUESTED && ride.getStatus() != RideStatus.SEARCHING_DRIVER) {
            throw new InvalidRideStateException("Cannot assign driver to ride in status: " + ride.getStatus());
        }

        ride.setDriverId(driverId);
        ride.setStatus(RideStatus.DRIVER_ASSIGNED);
        ride.setDriverAssignedAt(LocalDateTime.now());

        Ride savedRide = rideRepository.save(ride);
        kafkaTemplate.send("ride-events", "ride.driver.assigned", mapToResponse(savedRide));

        return mapToResponse(savedRide);
    }

    @Transactional
    public RideResponse updateStatus(Long rideId, RideStatus newStatus) {
        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RideNotFoundException("Ride not found: " + rideId));

        validateStatusTransition(ride.getStatus(), newStatus);

        ride.setStatus(newStatus);

        switch (newStatus) {
            case DRIVER_ARRIVED -> ride.setDriverArrivedAt(LocalDateTime.now());
            case ON_TRIP -> ride.setStartedAt(LocalDateTime.now());
            case COMPLETED -> ride.setCompletedAt(LocalDateTime.now());
            case CANCELLED_BY_USER, CANCELLED_BY_DRIVER -> ride.setCancelledAt(LocalDateTime.now());
            default -> {}
        }

        Ride savedRide = rideRepository.save(ride);
        kafkaTemplate.send("ride-events", "ride.status.updated", mapToResponse(savedRide));

        return mapToResponse(savedRide);
    }

    @Transactional
    public RideResponse cancelRide(Long rideId, String reason, boolean byUser) {
        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RideNotFoundException("Ride not found: " + rideId));

        List<RideStatus> cancellableStatuses = List.of(
                RideStatus.REQUESTED, RideStatus.SEARCHING_DRIVER,
                RideStatus.DRIVER_ASSIGNED, RideStatus.DRIVER_ARRIVED
        );

        if (!cancellableStatuses.contains(ride.getStatus())) {
            throw new InvalidRideStateException("Cannot cancel ride in status: " + ride.getStatus());
        }

        ride.setStatus(byUser ? RideStatus.CANCELLED_BY_USER : RideStatus.CANCELLED_BY_DRIVER);
        ride.setCancellationReason(reason);
        ride.setCancelledAt(LocalDateTime.now());

        Ride savedRide = rideRepository.save(ride);
        kafkaTemplate.send("ride-events", "ride.cancelled", mapToResponse(savedRide));

        return mapToResponse(savedRide);
    }

    @Transactional
    public RideResponse completeRide(Long rideId, BigDecimal actualFare) {
        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RideNotFoundException("Ride not found: " + rideId));

        if (ride.getStatus() != RideStatus.ON_TRIP) {
            throw new InvalidRideStateException("Cannot complete ride in status: " + ride.getStatus());
        }

        ride.setStatus(RideStatus.COMPLETED);
        ride.setActualFare(actualFare);
        ride.setCompletedAt(LocalDateTime.now());

        if (ride.getStartedAt() != null) {
            long minutes = java.time.Duration.between(ride.getStartedAt(), ride.getCompletedAt()).toMinutes();
            ride.setActualDuration((int) minutes);
        }

        Ride savedRide = rideRepository.save(ride);
        kafkaTemplate.send("ride-events", "ride.completed", mapToResponse(savedRide));

        return mapToResponse(savedRide);
    }

    @Transactional
    public void rateDriver(Long rideId, RatingRequest request) {
        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RideNotFoundException("Ride not found: " + rideId));

        if (ride.getStatus() != RideStatus.COMPLETED) {
            throw new InvalidRideStateException("Can only rate completed rides");
        }

        ride.setDriverRating(request.rating());
        ride.setDriverFeedback(request.feedback());
        rideRepository.save(ride);

        kafkaTemplate.send("rating-events", "driver.rated",
                new RatingEvent(ride.getDriverId(), request.rating(), request.feedback()));
    }

    @Transactional
    public void rateUser(Long rideId, RatingRequest request) {
        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RideNotFoundException("Ride not found: " + rideId));

        if (ride.getStatus() != RideStatus.COMPLETED) {
            throw new InvalidRideStateException("Can only rate completed rides");
        }

        ride.setUserRating(request.rating());
        ride.setUserFeedback(request.feedback());
        rideRepository.save(ride);

        kafkaTemplate.send("rating-events", "user.rated",
                new RatingEvent(ride.getUserId(), request.rating(), request.feedback()));
    }

    private void validateStatusTransition(RideStatus current, RideStatus next) {
        boolean valid = switch (current) {
            case SCHEDULED -> next == RideStatus.SEARCHING_DRIVER || next == RideStatus.CANCELLED_BY_USER;
            case REQUESTED -> next == RideStatus.SEARCHING_DRIVER || next == RideStatus.DRIVER_ASSIGNED ||
                              next == RideStatus.CANCELLED_BY_USER || next == RideStatus.NO_DRIVER_FOUND;
            case SEARCHING_DRIVER -> next == RideStatus.DRIVER_ASSIGNED || next == RideStatus.CANCELLED_BY_USER ||
                                     next == RideStatus.NO_DRIVER_FOUND;
            case DRIVER_ASSIGNED -> next == RideStatus.DRIVER_ARRIVED || next == RideStatus.CANCELLED_BY_USER ||
                                    next == RideStatus.CANCELLED_BY_DRIVER;
            case DRIVER_ARRIVED -> next == RideStatus.ON_TRIP || next == RideStatus.CANCELLED_BY_USER ||
                                   next == RideStatus.CANCELLED_BY_DRIVER;
            case ON_TRIP -> next == RideStatus.COMPLETED;
            default -> false;
        };

        if (!valid) {
            throw new InvalidRideStateException("Invalid status transition from " + current + " to " + next);
        }
    }

    private RideResponse mapToResponse(Ride ride) {
        return new RideResponse(
                ride.getId(),
                ride.getUserId(),
                ride.getDriverId(),
                ride.getStatus(),
                ride.getVehicleType(),
                ride.getPickupLatitude(),
                ride.getPickupLongitude(),
                ride.getPickupAddress(),
                ride.getDropLatitude(),
                ride.getDropLongitude(),
                ride.getDropAddress(),
                ride.getEstimatedFare(),
                ride.getActualFare(),
                ride.getDistance(),
                ride.getEstimatedDuration(),
                ride.getPaymentMethod(),
                ride.getPromoCode(),
                ride.getDiscount(),
                ride.getCreatedAt(),
                ride.getCompletedAt(),
                ride.isScheduled(),
                ride.getScheduledPickupTime(),
                ride.getScheduledRidePremium(),
                // Multi-stop fields
                ride.isMultiStop(),
                ride.getTotalStops(),
                ride.getCurrentStopIndex(),
                ride.getStopCharges(),
                ride.getWaitTimeCharges(),
                Collections.emptyList(), // Stops are loaded separately when needed
                // Pool ride fields
                ride.isPoolRide(),
                ride.getPoolId(),
                ride.getPoolDiscount(),
                ride.getPoolPickupOrder(),
                ride.getPoolDropOrder()
        );
    }

    public record RatingEvent(Long targetId, Integer rating, String feedback) {}
}

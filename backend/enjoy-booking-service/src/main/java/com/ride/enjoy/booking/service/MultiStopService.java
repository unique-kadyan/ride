package com.ride.enjoy.booking.service;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ride.enjoy.booking.dto.MultiStopRideRequest;
import com.ride.enjoy.booking.dto.ReorderStopsRequest;
import com.ride.enjoy.booking.dto.RideResponse;
import com.ride.enjoy.booking.dto.RideStopRequest;
import com.ride.enjoy.booking.dto.RideStopResponse;
import com.ride.enjoy.booking.entity.Ride;
import com.ride.enjoy.booking.entity.RideStop;
import com.ride.enjoy.booking.entity.RideStop.StopStatus;
import com.ride.enjoy.booking.exception.InvalidRideStateException;
import com.ride.enjoy.booking.exception.RideNotFoundException;
import com.ride.enjoy.booking.repository.RideRepository;
import com.ride.enjoy.booking.repository.RideStopRepository;
import com.ride.enjoy.common.enums.PaymentMethod;
import com.ride.enjoy.common.enums.RideStatus;
import com.ride.enjoy.common.event.RideRequestedEvent;

@Service
public class MultiStopService {

    // Pricing constants
    private static final BigDecimal PER_STOP_CHARGE = new BigDecimal("30.00");
    private static final BigDecimal WAIT_TIME_CHARGE_PER_MINUTE = new BigDecimal("2.00");
    private static final int FREE_WAIT_TIME_MINUTES = 3;
    private static final int MAX_STOPS = 3;

    private final RideRepository rideRepository;
    private final RideStopRepository rideStopRepository;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    public MultiStopService(RideRepository rideRepository,
                           RideStopRepository rideStopRepository,
                           KafkaTemplate<String, Object> kafkaTemplate) {
        this.rideRepository = rideRepository;
        this.rideStopRepository = rideStopRepository;
        this.kafkaTemplate = kafkaTemplate;
    }

    @Transactional
    public RideResponse createMultiStopRide(MultiStopRideRequest request) {
        // Validate stops count
        if (request.stops().size() > MAX_STOPS) {
            throw new InvalidRideStateException("Maximum " + MAX_STOPS + " stops allowed");
        }

        // Check if user already has an active ride
        List<RideStatus> activeStatuses = List.of(
                RideStatus.REQUESTED, RideStatus.SEARCHING_DRIVER,
                RideStatus.DRIVER_ASSIGNED, RideStatus.DRIVER_ARRIVED, RideStatus.ON_TRIP
        );

        rideRepository.findByUserIdAndStatusIn(request.userId(), activeStatuses)
                .ifPresent(r -> {
                    throw new InvalidRideStateException("User already has an active ride");
                });

        // Create the ride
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
        ride.setMultiStop(true);
        ride.setTotalStops(request.stops().size());
        ride.setCurrentStopIndex(0);

        // Calculate stop charges
        BigDecimal stopCharges = PER_STOP_CHARGE.multiply(BigDecimal.valueOf(request.stops().size()));
        ride.setStopCharges(stopCharges);

        Ride savedRide = rideRepository.save(ride);

        // Create stops
        int stopOrder = 1;
        for (RideStopRequest stopRequest : request.stops()) {
            RideStop stop = new RideStop();
            stop.setRide(savedRide);
            stop.setStopOrder(stopOrder++);
            stop.setLatitude(stopRequest.latitude());
            stop.setLongitude(stopRequest.longitude());
            stop.setAddress(stopRequest.address());
            stop.setEstimatedWaitMinutes(stopRequest.estimatedWaitMinutes() != null ? stopRequest.estimatedWaitMinutes() : 5);
            stop.setNotes(stopRequest.notes());
            stop.setStatus(StopStatus.PENDING);
            rideStopRepository.save(stop);
        }

        // Calculate estimated fare including stop charges
        BigDecimal estimatedFare = calculateMultiStopFare(savedRide.getId());
        savedRide.setEstimatedFare(estimatedFare);
        savedRide = rideRepository.save(savedRide);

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

    @Transactional
    public RideStopResponse addStop(Long rideId, RideStopRequest request) {
        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RideNotFoundException("Ride not found: " + rideId));

        // Validate ride state
        if (ride.getStatus() != RideStatus.REQUESTED &&
            ride.getStatus() != RideStatus.DRIVER_ASSIGNED &&
            ride.getStatus() != RideStatus.DRIVER_ARRIVED) {
            throw new InvalidRideStateException("Cannot add stop to ride in status: " + ride.getStatus());
        }

        // Check max stops
        List<RideStop> existingStops = rideStopRepository.findByRideIdOrderByStopOrderAsc(rideId);
        if (existingStops.size() >= MAX_STOPS) {
            throw new InvalidRideStateException("Maximum " + MAX_STOPS + " stops allowed");
        }

        // Create new stop
        RideStop stop = new RideStop();
        stop.setRide(ride);
        stop.setStopOrder(existingStops.size() + 1);
        stop.setLatitude(request.latitude());
        stop.setLongitude(request.longitude());
        stop.setAddress(request.address());
        stop.setEstimatedWaitMinutes(request.estimatedWaitMinutes() != null ? request.estimatedWaitMinutes() : 5);
        stop.setNotes(request.notes());
        stop.setStatus(StopStatus.PENDING);

        RideStop savedStop = rideStopRepository.save(stop);

        // Update ride
        ride.setMultiStop(true);
        ride.setTotalStops(existingStops.size() + 1);
        ride.setStopCharges(PER_STOP_CHARGE.multiply(BigDecimal.valueOf(ride.getTotalStops())));
        ride.setEstimatedFare(calculateMultiStopFare(rideId));
        rideRepository.save(ride);

        // Notify about fare update
        kafkaTemplate.send("ride-events", "ride.stops.updated", mapToResponse(ride));

        return mapToStopResponse(savedStop);
    }

    @Transactional
    public void removeStop(Long rideId, Long stopId) {
        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RideNotFoundException("Ride not found: " + rideId));

        // Validate ride state
        if (ride.getStatus() == RideStatus.ON_TRIP ||
            ride.getStatus() == RideStatus.COMPLETED) {
            throw new InvalidRideStateException("Cannot remove stop from ride in status: " + ride.getStatus());
        }

        RideStop stop = rideStopRepository.findById(stopId)
                .orElseThrow(() -> new RideNotFoundException("Stop not found: " + stopId));

        if (!stop.getRide().getId().equals(rideId)) {
            throw new InvalidRideStateException("Stop does not belong to this ride");
        }

        if (stop.getStatus() == StopStatus.COMPLETED) {
            throw new InvalidRideStateException("Cannot remove completed stop");
        }

        // Remove stop
        rideStopRepository.delete(stop);

        // Reorder remaining stops
        List<RideStop> remainingStops = rideStopRepository.findByRideIdOrderByStopOrderAsc(rideId);
        int order = 1;
        for (RideStop s : remainingStops) {
            s.setStopOrder(order++);
            rideStopRepository.save(s);
        }

        // Update ride
        ride.setTotalStops(remainingStops.size());
        ride.setMultiStop(!remainingStops.isEmpty());
        ride.setStopCharges(PER_STOP_CHARGE.multiply(BigDecimal.valueOf(remainingStops.size())));
        ride.setEstimatedFare(calculateMultiStopFare(rideId));
        rideRepository.save(ride);

        // Notify about fare update
        kafkaTemplate.send("ride-events", "ride.stops.updated", mapToResponse(ride));
    }

    @Transactional
    public List<RideStopResponse> reorderStops(Long rideId, ReorderStopsRequest request) {
        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RideNotFoundException("Ride not found: " + rideId));

        // Validate ride state
        if (ride.getStatus() == RideStatus.ON_TRIP) {
            throw new InvalidRideStateException("Cannot reorder stops during trip");
        }

        List<RideStop> stops = rideStopRepository.findByRideIdOrderByStopOrderAsc(rideId);

        // Validate all stop IDs exist
        if (request.stopIds().size() != stops.size()) {
            throw new InvalidRideStateException("Stop count mismatch");
        }

        // Reorder stops based on new order
        int order = 1;
        for (Long stopId : request.stopIds()) {
            RideStop stop = stops.stream()
                    .filter(s -> s.getId().equals(stopId))
                    .findFirst()
                    .orElseThrow(() -> new RideNotFoundException("Stop not found: " + stopId));

            stop.setStopOrder(order++);
            rideStopRepository.save(stop);
        }

        // Notify about update
        kafkaTemplate.send("ride-events", "ride.stops.reordered", mapToResponse(ride));

        return rideStopRepository.findByRideIdOrderByStopOrderAsc(rideId)
                .stream()
                .map(this::mapToStopResponse)
                .toList();
    }

    public BigDecimal calculateMultiStopFare(Long rideId) {
        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RideNotFoundException("Ride not found: " + rideId));

        List<RideStop> stops = rideStopRepository.findByRideIdOrderByStopOrderAsc(rideId);

        // Base fare (simplified - would come from pricing service in production)
        BigDecimal baseFare = ride.getEstimatedFare() != null ? ride.getEstimatedFare() : new BigDecimal("100.00");

        // Stop charges
        BigDecimal stopCharges = PER_STOP_CHARGE.multiply(BigDecimal.valueOf(stops.size()));

        // Wait time charges
        BigDecimal waitTimeCharges = BigDecimal.ZERO;
        for (RideStop stop : stops) {
            int actualWait = stop.calculateActualWaitMinutes();
            if (actualWait > FREE_WAIT_TIME_MINUTES) {
                int chargeableMinutes = actualWait - FREE_WAIT_TIME_MINUTES;
                waitTimeCharges = waitTimeCharges.add(
                        WAIT_TIME_CHARGE_PER_MINUTE.multiply(BigDecimal.valueOf(chargeableMinutes))
                );
            }
        }

        return baseFare.add(stopCharges).add(waitTimeCharges);
    }

    @Transactional
    public RideStopResponse markStopArrived(Long rideId, Long stopId) {
        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RideNotFoundException("Ride not found: " + rideId));

        if (ride.getStatus() != RideStatus.ON_TRIP) {
            throw new InvalidRideStateException("Ride must be on trip to mark stop arrived");
        }

        RideStop stop = rideStopRepository.findById(stopId)
                .orElseThrow(() -> new RideNotFoundException("Stop not found: " + stopId));

        if (!stop.getRide().getId().equals(rideId)) {
            throw new InvalidRideStateException("Stop does not belong to this ride");
        }

        if (stop.getStatus() != StopStatus.PENDING && stop.getStatus() != StopStatus.EN_ROUTE) {
            throw new InvalidRideStateException("Stop is not in a valid state to mark arrived");
        }

        stop.setStatus(StopStatus.ARRIVED);
        stop.setArrivedAt(LocalDateTime.now());
        RideStop savedStop = rideStopRepository.save(stop);

        // Notify about stop arrival
        kafkaTemplate.send("ride-events", "ride.stop.arrived", mapToStopResponse(savedStop));

        return mapToStopResponse(savedStop);
    }

    @Transactional
    public RideStopResponse markStopCompleted(Long rideId, Long stopId) {
        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RideNotFoundException("Ride not found: " + rideId));

        if (ride.getStatus() != RideStatus.ON_TRIP) {
            throw new InvalidRideStateException("Ride must be on trip to mark stop completed");
        }

        RideStop stop = rideStopRepository.findById(stopId)
                .orElseThrow(() -> new RideNotFoundException("Stop not found: " + stopId));

        if (!stop.getRide().getId().equals(rideId)) {
            throw new InvalidRideStateException("Stop does not belong to this ride");
        }

        if (stop.getStatus() != StopStatus.ARRIVED && stop.getStatus() != StopStatus.WAITING) {
            throw new InvalidRideStateException("Stop must be arrived or waiting to mark completed");
        }

        // Calculate wait time and charges
        LocalDateTime departedAt = LocalDateTime.now();
        stop.setDepartedAt(departedAt);
        stop.setStatus(StopStatus.COMPLETED);

        if (stop.getArrivedAt() != null) {
            int waitMinutes = (int) Duration.between(stop.getArrivedAt(), departedAt).toMinutes();
            stop.setWaitTimeMinutes(waitMinutes);

            // Calculate wait time charge
            if (waitMinutes > FREE_WAIT_TIME_MINUTES) {
                int chargeableMinutes = waitMinutes - FREE_WAIT_TIME_MINUTES;
                BigDecimal waitCharge = WAIT_TIME_CHARGE_PER_MINUTE.multiply(BigDecimal.valueOf(chargeableMinutes));
                stop.setWaitTimeCharge(waitCharge);
            }
        }

        RideStop savedStop = rideStopRepository.save(stop);

        // Update ride current stop index
        ride.setCurrentStopIndex(ride.getCurrentStopIndex() + 1);

        // Update total wait time charges
        BigDecimal totalWaitCharges = rideStopRepository.findByRideIdOrderByStopOrderAsc(rideId)
                .stream()
                .map(RideStop::getWaitTimeCharge)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        ride.setWaitTimeCharges(totalWaitCharges);

        rideRepository.save(ride);

        // Notify about stop completion
        kafkaTemplate.send("ride-events", "ride.stop.completed", mapToStopResponse(savedStop));

        return mapToStopResponse(savedStop);
    }

    public List<RideStopResponse> getStops(Long rideId) {
        return rideStopRepository.findByRideIdOrderByStopOrderAsc(rideId)
                .stream()
                .map(this::mapToStopResponse)
                .toList();
    }

    private RideStopResponse mapToStopResponse(RideStop stop) {
        return new RideStopResponse(
                stop.getId(),
                stop.getRide().getId(),
                stop.getStopOrder(),
                stop.getLatitude(),
                stop.getLongitude(),
                stop.getAddress(),
                stop.getWaitTimeMinutes(),
                stop.getEstimatedWaitMinutes(),
                stop.getArrivedAt(),
                stop.getDepartedAt(),
                stop.getStatus(),
                stop.getWaitTimeCharge(),
                stop.getNotes()
        );
    }

    private RideResponse mapToResponse(Ride ride) {
        List<RideStopResponse> stopResponses = rideStopRepository.findByRideIdOrderByStopOrderAsc(ride.getId())
                .stream()
                .map(this::mapToStopResponse)
                .toList();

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
                ride.isMultiStop(),
                ride.getTotalStops(),
                ride.getCurrentStopIndex(),
                ride.getStopCharges(),
                ride.getWaitTimeCharges(),
                stopResponses,
                ride.isPoolRide(),
                ride.getPoolId(),
                ride.getPoolDiscount(),
                ride.getPoolPickupOrder(),
                ride.getPoolDropOrder()
        );
    }
}

package com.ride.enjoy.booking.service;

import com.ride.enjoy.booking.dto.*;
import com.ride.enjoy.booking.entity.PoolPassenger;
import com.ride.enjoy.booking.entity.PoolRide;
import com.ride.enjoy.booking.entity.Ride;
import com.ride.enjoy.booking.exception.InvalidRideStateException;
import com.ride.enjoy.booking.exception.RideNotFoundException;
import com.ride.enjoy.booking.repository.PoolRideRepository;
import com.ride.enjoy.booking.repository.RideRepository;
import com.ride.enjoy.common.enums.PaymentMethod;
import com.ride.enjoy.common.enums.RideStatus;
import com.ride.enjoy.common.enums.VehicleType;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class PoolingService {

    private static final Logger log = LoggerFactory.getLogger(PoolingService.class);

    // Discount range for pool rides
    private static final BigDecimal MIN_DISCOUNT_PERCENT = new BigDecimal("0.30"); // 30%
    private static final BigDecimal MAX_DISCOUNT_PERCENT = new BigDecimal("0.40"); // 40%

    // Direction tolerance in degrees for route matching
    private static final double DIRECTION_TOLERANCE = 30.0;

    // Maximum detour allowed for pool rides (in km)
    private static final double MAX_DETOUR_KM = 3.0;

    // Pool matching window in minutes
    private static final int MATCHING_WINDOW_MINUTES = 10;

    // Geographic search radius in degrees (approximately 5km at equator)
    private static final double SEARCH_RADIUS = 0.045;

    private final PoolRideRepository poolRideRepository;
    private final RideRepository rideRepository;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    public PoolingService(PoolRideRepository poolRideRepository,
                         RideRepository rideRepository,
                         KafkaTemplate<String, Object> kafkaTemplate) {
        this.poolRideRepository = poolRideRepository;
        this.rideRepository = rideRepository;
        this.kafkaTemplate = kafkaTemplate;
    }

    /**
     * Search for available pools matching the user's route.
     */
    public PoolSearchResponse findMatchingPools(PoolSearchRequest request) {
        log.info("Searching pools for user {} from ({}, {}) to ({}, {})",
                request.userId(), request.pickupLatitude(), request.pickupLongitude(),
                request.dropLatitude(), request.dropLongitude());

        // Calculate regular fare first
        BigDecimal regularFare = calculateBaseFare(
                request.pickupLatitude(), request.pickupLongitude(),
                request.dropLatitude(), request.dropLongitude(),
                request.vehicleType() != null ? request.vehicleType() : VehicleType.SEDAN
        );

        // Calculate route direction
        double userDirection = calculateBearing(
                request.pickupLatitude(), request.pickupLongitude(),
                request.dropLatitude(), request.dropLongitude()
        );

        // Search for matching pools
        LocalDateTime cutoffTime = LocalDateTime.now().minusMinutes(MATCHING_WINDOW_MINUTES);
        List<RideStatus> activeStatuses = List.of(RideStatus.REQUESTED, RideStatus.SEARCHING_DRIVER);

        // Get pools within geographic area
        double minLat = Math.min(request.pickupLatitude(), request.dropLatitude()) - SEARCH_RADIUS;
        double maxLat = Math.max(request.pickupLatitude(), request.dropLatitude()) + SEARCH_RADIUS;
        double minLng = Math.min(request.pickupLongitude(), request.dropLongitude()) - SEARCH_RADIUS;
        double maxLng = Math.max(request.pickupLongitude(), request.dropLongitude()) + SEARCH_RADIUS;

        List<PoolRide> candidatePools = poolRideRepository.findMatchingPools(
                activeStatuses, cutoffTime, minLat, maxLat, minLng, maxLng
        );

        // Filter by direction compatibility
        List<PoolRide> matchingPools = candidatePools.stream()
                .filter(pool -> isDirectionCompatible(pool.getRouteDirection(), userDirection))
                .filter(pool -> isRouteCompatible(pool, request))
                .toList();

        // Calculate fare estimates for each pool
        List<PoolRideResponse> availablePools = matchingPools.stream()
                .map(pool -> {
                    BigDecimal discount = calculatePoolDiscount(pool, request);
                    BigDecimal poolFare = regularFare.multiply(BigDecimal.ONE.subtract(discount))
                            .setScale(2, RoundingMode.HALF_UP);
                    BigDecimal savings = regularFare.subtract(poolFare);
                    return PoolRideResponse.forSearch(pool, poolFare, savings,
                            discount.multiply(new BigDecimal("100")));
                })
                .toList();

        // Calculate fare range
        BigDecimal poolFareMin = regularFare.multiply(BigDecimal.ONE.subtract(MAX_DISCOUNT_PERCENT))
                .setScale(2, RoundingMode.HALF_UP);
        BigDecimal poolFareMax = regularFare.multiply(BigDecimal.ONE.subtract(MIN_DISCOUNT_PERCENT))
                .setScale(2, RoundingMode.HALF_UP);

        // Estimate bonus points: 2x multiplier for pool rides (1 point per ₹10)
        int estimatedBonusPoints = poolFareMin.intValue() / 10 * 2;

        return new PoolSearchResponse(
                availablePools,
                regularFare,
                poolFareMin,
                poolFareMax,
                regularFare.subtract(poolFareMax),
                regularFare.subtract(poolFareMin),
                MIN_DISCOUNT_PERCENT.multiply(new BigDecimal("100")),
                MAX_DISCOUNT_PERCENT.multiply(new BigDecimal("100")),
                true, // Can always create new pool
                5, // Average match time
                estimatedBonusPoints,
                matchingPools.size() // Nearby cabs in shared mode
        );
    }

    /**
     * Create a new pool ride.
     */
    @Transactional
    public PoolRideResponse createPoolRide(PoolCreateRequest request) {
        log.info("Creating pool ride for user {}", request.userId());

        // Check if user already has an active ride/pool
        checkUserHasNoActiveRide(request.userId());

        // Calculate route direction
        double direction = calculateBearing(
                request.pickupLatitude(), request.pickupLongitude(),
                request.dropLatitude(), request.dropLongitude()
        );

        // Create pool ride
        PoolRide poolRide = new PoolRide();
        poolRide.setStatus(RideStatus.REQUESTED);
        poolRide.setRouteDirection(direction);
        poolRide.setMatchingWindowMinutes(MATCHING_WINDOW_MINUTES);

        // Create the individual ride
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
        ride.setPoolRide(true);

        // Calculate fares
        BigDecimal baseFare = calculateBaseFare(
                request.pickupLatitude(), request.pickupLongitude(),
                request.dropLatitude(), request.dropLongitude(),
                request.vehicleType()
        );

        // Initial discount (single passenger gets minimum discount)
        BigDecimal discount = MIN_DISCOUNT_PERCENT;
        BigDecimal discountAmount = baseFare.multiply(discount).setScale(2, RoundingMode.HALF_UP);
        BigDecimal poolFare = baseFare.subtract(discountAmount);

        ride.setEstimatedFare(poolFare);
        ride.setPoolDiscount(discountAmount);

        Ride savedRide = rideRepository.save(ride);

        // Create pool passenger
        PoolPassenger passenger = new PoolPassenger();
        passenger.setUserId(request.userId());
        passenger.setRide(savedRide);
        passenger.setPickupLatitude(request.pickupLatitude());
        passenger.setPickupLongitude(request.pickupLongitude());
        passenger.setPickupAddress(request.pickupAddress());
        passenger.setDropLatitude(request.dropLatitude());
        passenger.setDropLongitude(request.dropLongitude());
        passenger.setDropAddress(request.dropAddress());
        passenger.setOriginalFare(baseFare);
        passenger.setFare(poolFare);
        passenger.setDiscountAmount(discountAmount);
        passenger.setDiscountPercentage(discount.multiply(new BigDecimal("100")));
        passenger.setPickupOrder(1);
        passenger.setDropOrder(1);
        passenger.setMaskedName(PoolPassenger.maskName("User " + request.userId())); // Would get actual name from user service
        passenger.setPoolCreator(true); // First passenger is the pool creator/sharer

        poolRide.addPassenger(passenger);
        poolRide.setEstimatedSavings(discountAmount);
        poolRide.updateBoundingBox();

        // Calculate distance
        double distance = calculateDistance(
                request.pickupLatitude(), request.pickupLongitude(),
                request.dropLatitude(), request.dropLongitude()
        );
        poolRide.setTotalDistance(BigDecimal.valueOf(distance).setScale(2, RoundingMode.HALF_UP));
        poolRide.setEstimatedDuration((int) (distance * 3)); // Rough estimate: 3 min per km

        PoolRide savedPoolRide = poolRideRepository.save(poolRide);

        // Update ride with pool ID
        savedRide.setPoolId(savedPoolRide.getId());
        savedRide.setPoolPickupOrder(1);
        savedRide.setPoolDropOrder(1);
        rideRepository.save(savedRide);

        log.info("Created pool ride {} with passenger ride {}", savedPoolRide.getId(), savedRide.getId());

        // Publish event for matching service
        kafkaTemplate.send("pool-ride-events", "pool.created", new PoolCreatedEvent(
                savedPoolRide.getId(),
                request.userId(),
                direction,
                request.pickupLatitude(),
                request.pickupLongitude(),
                request.dropLatitude(),
                request.dropLongitude()
        ));

        return PoolRideResponse.fromEntity(savedPoolRide, request.userId());
    }

    /**
     * Join an existing pool ride.
     */
    @Transactional
    public PoolRideResponse joinPool(Long poolId, PoolJoinRequest request) {
        log.info("User {} joining pool {}", request.userId(), poolId);

        PoolRide poolRide = poolRideRepository.findById(poolId)
                .orElseThrow(() -> new RideNotFoundException("Pool ride not found: " + poolId));

        // Validate pool is joinable
        if (!poolRide.canAcceptMorePassengers()) {
            throw new InvalidRideStateException("Pool is full or not accepting passengers");
        }

        if (!poolRide.isWithinMatchingWindow()) {
            throw new InvalidRideStateException("Pool matching window has expired");
        }

        // Check user doesn't have active ride
        checkUserHasNoActiveRide(request.userId());

        // Get vehicle type from existing passengers
        VehicleType vehicleType = poolRide.getPassengers().get(0).getRide().getVehicleType();

        // Create individual ride
        Ride ride = new Ride();
        ride.setUserId(request.userId());
        ride.setVehicleType(vehicleType);
        ride.setPickupLatitude(request.pickupLatitude());
        ride.setPickupLongitude(request.pickupLongitude());
        ride.setPickupAddress(request.pickupAddress());
        ride.setDropLatitude(request.dropLatitude());
        ride.setDropLongitude(request.dropLongitude());
        ride.setDropAddress(request.dropAddress());
        ride.setPaymentMethod(request.paymentMethod() != null ? request.paymentMethod() : PaymentMethod.CASH);
        ride.setStatus(RideStatus.REQUESTED);
        ride.setPoolRide(true);
        ride.setPoolId(poolId);

        // Calculate fares with better discount (more passengers = better discount)
        BigDecimal baseFare = calculateBaseFare(
                request.pickupLatitude(), request.pickupLongitude(),
                request.dropLatitude(), request.dropLongitude(),
                vehicleType
        );

        // More passengers = higher discount (scales from 30% to 40%)
        int passengerCount = poolRide.getCurrentPassengers() + 1;
        BigDecimal discount = calculateDiscountForPassengerCount(passengerCount);
        BigDecimal discountAmount = baseFare.multiply(discount).setScale(2, RoundingMode.HALF_UP);
        BigDecimal poolFare = baseFare.subtract(discountAmount);

        ride.setEstimatedFare(poolFare);
        ride.setPoolDiscount(discountAmount);

        Ride savedRide = rideRepository.save(ride);

        // Create pool passenger
        PoolPassenger passenger = new PoolPassenger();
        passenger.setUserId(request.userId());
        passenger.setRide(savedRide);
        passenger.setPickupLatitude(request.pickupLatitude());
        passenger.setPickupLongitude(request.pickupLongitude());
        passenger.setPickupAddress(request.pickupAddress());
        passenger.setDropLatitude(request.dropLatitude());
        passenger.setDropLongitude(request.dropLongitude());
        passenger.setDropAddress(request.dropAddress());
        passenger.setOriginalFare(baseFare);
        passenger.setFare(poolFare);
        passenger.setDiscountAmount(discountAmount);
        passenger.setDiscountPercentage(discount.multiply(new BigDecimal("100")));
        passenger.setMaskedName(PoolPassenger.maskName("User " + request.userId()));

        poolRide.addPassenger(passenger);

        // Optimize route with new passenger
        optimizeRoute(poolRide);

        // Update pool savings
        BigDecimal totalSavings = poolRide.getPassengers().stream()
                .map(PoolPassenger::getDiscountAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        poolRide.setEstimatedSavings(totalSavings);

        poolRide.updateBoundingBox();

        // Update existing passengers with better discount
        updateExistingPassengerDiscounts(poolRide, passengerCount);

        PoolRide savedPoolRide = poolRideRepository.save(poolRide);

        // Update ride with pickup/drop order
        savedRide.setPoolPickupOrder(passenger.getPickupOrder());
        savedRide.setPoolDropOrder(passenger.getDropOrder());
        rideRepository.save(savedRide);

        log.info("User {} joined pool {} as passenger {}", request.userId(), poolId, passengerCount);

        // Publish event
        kafkaTemplate.send("pool-ride-events", "pool.passenger.joined", new PoolPassengerJoinedEvent(
                poolId,
                request.userId(),
                passengerCount,
                poolRide.getMaxPassengers()
        ));

        return PoolRideResponse.fromEntity(savedPoolRide, request.userId());
    }

    /**
     * Get pool ride details.
     */
    public PoolRideResponse getPoolRide(Long poolId, Long userId) {
        PoolRide poolRide = poolRideRepository.findById(poolId)
                .orElseThrow(() -> new RideNotFoundException("Pool ride not found: " + poolId));

        return PoolRideResponse.fromEntity(poolRide, userId);
    }

    /**
     * Calculate pool fare with discount.
     */
    public BigDecimal calculatePoolFare(BigDecimal baseFare, int passengerCount) {
        BigDecimal discount = calculateDiscountForPassengerCount(passengerCount);
        return baseFare.multiply(BigDecimal.ONE.subtract(discount))
                .setScale(2, RoundingMode.HALF_UP);
    }

    /**
     * Optimize pickup and drop order for all passengers.
     */
    public void optimizeRoute(PoolRide poolRide) {
        List<PoolPassenger> passengers = poolRide.getPassengers();
        if (passengers.size() <= 1) {
            passengers.forEach(p -> {
                p.setPickupOrder(1);
                p.setDropOrder(1);
            });
            return;
        }

        // Simple optimization: sort pickups by latitude, then drops by latitude
        // In production, this would use a proper routing API

        // Create list of all stops (pickup and drop for each passenger)
        List<RouteStop> stops = new ArrayList<>();
        for (PoolPassenger p : passengers) {
            stops.add(new RouteStop(p, true, p.getPickupLatitude(), p.getPickupLongitude()));
            stops.add(new RouteStop(p, false, p.getDropLatitude(), p.getDropLongitude()));
        }

        // Use nearest neighbor algorithm for route optimization
        List<RouteStop> optimizedRoute = optimizeStopsNearestNeighbor(stops);

        // Assign orders
        int pickupOrder = 0;
        int dropOrder = 0;
        Set<Long> pickedUp = new HashSet<>();

        for (RouteStop stop : optimizedRoute) {
            if (stop.isPickup) {
                pickupOrder++;
                stop.passenger.setPickupOrder(pickupOrder);
                pickedUp.add(stop.passenger.getId());
            } else {
                // Only count drop if passenger was picked up
                if (pickedUp.contains(stop.passenger.getId())) {
                    dropOrder++;
                    stop.passenger.setDropOrder(dropOrder);
                }
            }
        }

        // Calculate estimated times
        LocalDateTime now = LocalDateTime.now();
        int minutesSoFar = 0;

        for (RouteStop stop : optimizedRoute) {
            minutesSoFar += 5; // Rough estimate: 5 minutes between stops
            if (stop.isPickup) {
                stop.passenger.setEstimatedPickupTime(now.plusMinutes(minutesSoFar));
            } else {
                stop.passenger.setEstimatedDropTime(now.plusMinutes(minutesSoFar));
            }
        }

        // Update total estimated duration
        poolRide.setEstimatedDuration(minutesSoFar);
    }

    /**
     * Complete a pool ride and trigger creator bonus points.
     * Called when the last passenger in the pool is dropped off.
     */
    @Transactional
    public void completePoolRide(Long poolId) {
        PoolRide poolRide = poolRideRepository.findById(poolId)
                .orElseThrow(() -> new RideNotFoundException("Pool ride not found: " + poolId));

        poolRide.setStatus(RideStatus.COMPLETED);
        poolRide.setCompletedAt(LocalDateTime.now());
        poolRideRepository.save(poolRide);

        // Find the pool creator
        PoolPassenger creator = poolRide.getPassengers().stream()
                .filter(PoolPassenger::isPoolCreator)
                .findFirst()
                .orElse(null);

        if (creator != null) {
            // Count completed co-passengers (excluding creator)
            long completedCoPassengers = poolRide.getPassengers().stream()
                    .filter(p -> !p.isPoolCreator())
                    .filter(p -> p.getStatus() == PoolPassenger.PoolPassengerStatus.DROPPED)
                    .count();

            if (completedCoPassengers > 0) {
                log.info("Pool {} completed. Creator user {} gets bonus for {} co-passengers",
                        poolId, creator.getUserId(), completedCoPassengers);

                // Publish event for loyalty service to credit pool creator bonus
                kafkaTemplate.send("pool-ride-events", "pool.completed", new PoolCompletedEvent(
                        poolId,
                        creator.getUserId(),
                        (int) completedCoPassengers,
                        creator.getRide() != null ? creator.getRide().getId() : null
                ));
            }
        }
    }

    // Helper classes and methods

    private record RouteStop(PoolPassenger passenger, boolean isPickup, double lat, double lng) {}

    private List<RouteStop> optimizeStopsNearestNeighbor(List<RouteStop> stops) {
        if (stops.isEmpty()) return stops;

        List<RouteStop> result = new ArrayList<>();
        Set<RouteStop> remaining = new HashSet<>(stops);
        Set<Long> pickedUpPassengers = new HashSet<>();

        // Start with the first pickup (northernmost)
        RouteStop current = stops.stream()
                .filter(s -> s.isPickup)
                .max(Comparator.comparingDouble(s -> s.lat))
                .orElse(stops.get(0));

        result.add(current);
        remaining.remove(current);
        if (current.isPickup) {
            pickedUpPassengers.add(current.passenger.getId());
        }

        while (!remaining.isEmpty()) {
            final RouteStop curr = current;

            // Find nearest valid stop
            // A drop is only valid if the passenger has been picked up
            Optional<RouteStop> next = remaining.stream()
                    .filter(s -> s.isPickup || pickedUpPassengers.contains(s.passenger.getId()))
                    .min(Comparator.comparingDouble(s ->
                            calculateDistance(curr.lat, curr.lng, s.lat, s.lng)));

            if (next.isPresent()) {
                current = next.get();
                result.add(current);
                remaining.remove(current);
                if (current.isPickup) {
                    pickedUpPassengers.add(current.passenger.getId());
                }
            } else {
                break;
            }
        }

        return result;
    }

    private void checkUserHasNoActiveRide(Long userId) {
        List<RideStatus> activeStatuses = List.of(
                RideStatus.REQUESTED, RideStatus.SEARCHING_DRIVER,
                RideStatus.DRIVER_ASSIGNED, RideStatus.DRIVER_ARRIVED, RideStatus.ON_TRIP
        );

        rideRepository.findByUserIdAndStatusIn(userId, activeStatuses)
                .ifPresent(r -> {
                    throw new InvalidRideStateException("User already has an active ride");
                });
    }

    private boolean isDirectionCompatible(Double poolDirection, double userDirection) {
        if (poolDirection == null) return true;

        double diff = Math.abs(poolDirection - userDirection);
        // Handle wraparound at 360 degrees
        if (diff > 180) diff = 360 - diff;
        return diff <= DIRECTION_TOLERANCE;
    }

    private boolean isRouteCompatible(PoolRide pool, PoolSearchRequest request) {
        // Check if the new route doesn't add too much detour
        // This is a simplified check; production would use actual routing API

        // Get pool's current route bounds
        double poolCenterLat = (pool.getMinLatitude() + pool.getMaxLatitude()) / 2;
        double poolCenterLng = (pool.getMinLongitude() + pool.getMaxLongitude()) / 2;

        // Check if pickup and drop are within reasonable distance
        double pickupDistance = calculateDistance(
                poolCenterLat, poolCenterLng,
                request.pickupLatitude(), request.pickupLongitude()
        );

        double dropDistance = calculateDistance(
                poolCenterLat, poolCenterLng,
                request.dropLatitude(), request.dropLongitude()
        );

        return pickupDistance <= MAX_DETOUR_KM && dropDistance <= MAX_DETOUR_KM;
    }

    private BigDecimal calculatePoolDiscount(PoolRide pool, PoolSearchRequest request) {
        // Better route match = higher discount
        int currentPassengers = pool.getCurrentPassengers();

        // Base discount based on passenger count
        BigDecimal baseDiscount = calculateDiscountForPassengerCount(currentPassengers + 1);

        // Bonus for good route alignment
        double direction = calculateBearing(
                request.pickupLatitude(), request.pickupLongitude(),
                request.dropLatitude(), request.dropLongitude()
        );

        double directionDiff = Math.abs(pool.getRouteDirection() - direction);
        if (directionDiff > 180) directionDiff = 360 - directionDiff;

        // Up to 5% bonus for perfect alignment
        BigDecimal alignmentBonus = BigDecimal.valueOf((DIRECTION_TOLERANCE - directionDiff) / DIRECTION_TOLERANCE * 0.05);

        BigDecimal totalDiscount = baseDiscount.add(alignmentBonus);

        // Cap at max discount
        return totalDiscount.min(MAX_DISCOUNT_PERCENT);
    }

    private BigDecimal calculateDiscountForPassengerCount(int passengerCount) {
        // Scale linearly from 30% (1 passenger) to 40% (4 passengers)
        double scale = Math.min((passengerCount - 1) / 3.0, 1.0);
        double discountPercent = 0.30 + (scale * 0.10);
        return BigDecimal.valueOf(discountPercent);
    }

    private void updateExistingPassengerDiscounts(PoolRide poolRide, int newPassengerCount) {
        BigDecimal newDiscount = calculateDiscountForPassengerCount(newPassengerCount);

        for (PoolPassenger passenger : poolRide.getPassengers()) {
            BigDecimal originalFare = passenger.getOriginalFare();
            BigDecimal discountAmount = originalFare.multiply(newDiscount).setScale(2, RoundingMode.HALF_UP);
            BigDecimal newFare = originalFare.subtract(discountAmount);

            passenger.setDiscountAmount(discountAmount);
            passenger.setDiscountPercentage(newDiscount.multiply(new BigDecimal("100")));
            passenger.setFare(newFare);

            // Update associated ride
            Ride ride = passenger.getRide();
            if (ride != null) {
                ride.setPoolDiscount(discountAmount);
                ride.setEstimatedFare(newFare);
                rideRepository.save(ride);
            }
        }
    }

    private BigDecimal calculateBaseFare(double pickupLat, double pickupLng,
                                         double dropLat, double dropLng,
                                         VehicleType vehicleType) {
        double distance = calculateDistance(pickupLat, pickupLng, dropLat, dropLng);

        BigDecimal baseFare = switch (vehicleType) {
            case MINI -> new BigDecimal("30");
            case SEDAN -> new BigDecimal("50");
            case SUV -> new BigDecimal("80");
            case PREMIUM -> new BigDecimal("100");
            case AUTO -> new BigDecimal("25");
            case BIKE -> new BigDecimal("15");
        };

        BigDecimal perKmRate = switch (vehicleType) {
            case MINI -> new BigDecimal("12");
            case SEDAN -> new BigDecimal("15");
            case SUV -> new BigDecimal("20");
            case PREMIUM -> new BigDecimal("25");
            case AUTO -> new BigDecimal("10");
            case BIKE -> new BigDecimal("6");
        };

        return baseFare.add(perKmRate.multiply(BigDecimal.valueOf(distance)))
                .setScale(2, RoundingMode.HALF_UP);
    }

    private double calculateDistance(double lat1, double lon1, double lat2, double lon2) {
        // Haversine formula
        final int R = 6371; // Earth's radius in km
        double latDistance = Math.toRadians(lat2 - lat1);
        double lonDistance = Math.toRadians(lon2 - lon1);
        double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(lonDistance / 2) * Math.sin(lonDistance / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    private double calculateBearing(double lat1, double lon1, double lat2, double lon2) {
        double dLon = Math.toRadians(lon2 - lon1);
        double lat1Rad = Math.toRadians(lat1);
        double lat2Rad = Math.toRadians(lat2);

        double x = Math.sin(dLon) * Math.cos(lat2Rad);
        double y = Math.cos(lat1Rad) * Math.sin(lat2Rad)
                - Math.sin(lat1Rad) * Math.cos(lat2Rad) * Math.cos(dLon);

        double bearing = Math.toDegrees(Math.atan2(x, y));
        return (bearing + 360) % 360;
    }

    // Kafka event records
    public record PoolCreatedEvent(Long poolId, Long userId, Double direction,
                                   Double pickupLat, Double pickupLng,
                                   Double dropLat, Double dropLng) {}

    public record PoolPassengerJoinedEvent(Long poolId, Long userId,
                                           int currentPassengers, int maxPassengers) {}

    public record PoolCompletedEvent(Long poolId, Long creatorUserId,
                                     int coPassengerCount, Long creatorRideId) {}
}

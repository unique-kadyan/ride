package com.ride.enjoy.booking.service;

import com.ride.enjoy.booking.dto.*;
import com.ride.enjoy.booking.entity.OutstationBooking;
import com.ride.enjoy.booking.entity.OutstationFare;
import com.ride.enjoy.booking.entity.OutstationRoute;
import com.ride.enjoy.booking.enums.OutstationBookingStatus;
import com.ride.enjoy.booking.enums.TripType;
import com.ride.enjoy.booking.exception.InvalidRideStateException;
import com.ride.enjoy.booking.exception.RideNotFoundException;
import com.ride.enjoy.booking.repository.OutstationBookingRepository;
import com.ride.enjoy.booking.repository.OutstationFareRepository;
import com.ride.enjoy.booking.repository.OutstationRouteRepository;
import com.ride.enjoy.common.enums.PaymentMethod;
import com.ride.enjoy.common.enums.VehicleType;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class OutstationService {

    private static final BigDecimal DRIVER_ALLOWANCE_PER_DAY = new BigDecimal("300");
    private static final BigDecimal NIGHT_CHARGE = new BigDecimal("200");
    private static final BigDecimal ROUND_TRIP_DISCOUNT_PERCENTAGE = new BigDecimal("10");
    private static final int MINIMUM_ADVANCE_BOOKING_HOURS = 24;

    // Default per km rates
    private static final BigDecimal SEDAN_PER_KM = new BigDecimal("12");
    private static final BigDecimal SUV_PER_KM = new BigDecimal("16");
    private static final BigDecimal PREMIUM_PER_KM = new BigDecimal("20");

    private final OutstationRouteRepository routeRepository;
    private final OutstationBookingRepository bookingRepository;
    private final OutstationFareRepository fareRepository;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    public OutstationService(
            OutstationRouteRepository routeRepository,
            OutstationBookingRepository bookingRepository,
            OutstationFareRepository fareRepository,
            KafkaTemplate<String, Object> kafkaTemplate) {
        this.routeRepository = routeRepository;
        this.bookingRepository = bookingRepository;
        this.fareRepository = fareRepository;
        this.kafkaTemplate = kafkaTemplate;
    }

    // Route Operations

    public List<OutstationRouteResponse> searchOutstationRoutes(String query) {
        List<OutstationRoute> routes;
        if (query == null || query.isBlank()) {
            routes = routeRepository.findByActiveTrue();
        } else {
            routes = routeRepository.searchRoutes(query);
        }
        return routes.stream().map(this::mapToRouteResponse).toList();
    }

    public List<OutstationRouteResponse> getPopularRoutes() {
        return routeRepository.findByPopularTrueAndActiveTrue()
                .stream()
                .map(this::mapToRouteResponse)
                .toList();
    }

    public List<OutstationRouteResponse> getRoutesFromCity(String fromCity) {
        return routeRepository.findByFromCityIgnoreCaseAndActiveTrue(fromCity)
                .stream()
                .map(this::mapToRouteResponse)
                .toList();
    }

    public OutstationRouteResponse getRoute(Long routeId) {
        OutstationRoute route = routeRepository.findById(routeId)
                .orElseThrow(() -> new RideNotFoundException("Route not found: " + routeId));
        return mapToRouteResponse(route);
    }

    // Fare Calculation

    public OutstationFareEstimateResponse calculateOutstationFare(OutstationFareEstimateRequest request) {
        BigDecimal distance;

        if (request.routeId() != null) {
            OutstationRoute route = routeRepository.findById(request.routeId())
                    .orElseThrow(() -> new RideNotFoundException("Route not found: " + request.routeId()));
            distance = route.getDistance();
        } else if (request.distance() != null) {
            distance = request.distance();
        } else {
            throw new InvalidRideStateException("Either routeId or distance must be provided");
        }

        int tripDays = calculateTripDays(request.tripType(), request.departureDate(), request.returnDate());
        BigDecimal perKmRate = getPerKmRate(request.vehicleType());

        OutstationFareBreakdown fareBreakdown = calculateFareBreakdown(
                distance, perKmRate, tripDays, request.tripType(), request.includeNightCharge());

        List<String> inclusions = List.of(
                "Driver allowance",
                "Fuel charges",
                "All applicable taxes",
                tripDays + " days trip coverage"
        );

        List<String> exclusions = List.of(
                "Toll charges (as per actual)",
                "Parking charges (as per actual)",
                "State permits (if applicable)",
                "Night halt charges after 10 PM"
        );

        String note = request.tripType() == TripType.ROUND_TRIP
                ? "10% discount applied for round trip booking"
                : "For round trip, you get 10% discount on total fare";

        return new OutstationFareEstimateResponse(
                request.tripType(),
                request.vehicleType(),
                distance,
                tripDays,
                fareBreakdown,
                inclusions,
                exclusions,
                note
        );
    }

    private OutstationFareBreakdown calculateFareBreakdown(
            BigDecimal distance, BigDecimal perKmRate, int tripDays,
            TripType tripType, boolean includeNightCharge) {

        BigDecimal totalDistance = tripType == TripType.ROUND_TRIP
                ? distance.multiply(new BigDecimal("2"))
                : distance;

        BigDecimal baseFare = totalDistance.multiply(perKmRate);
        BigDecimal driverAllowance = DRIVER_ALLOWANCE_PER_DAY.multiply(new BigDecimal(tripDays));
        BigDecimal nightCharge = includeNightCharge ? NIGHT_CHARGE : BigDecimal.ZERO;
        BigDecimal stateTax = baseFare.multiply(new BigDecimal("0.05")).setScale(2, RoundingMode.HALF_UP); // 5% state tax

        BigDecimal roundTripDiscount = BigDecimal.ZERO;
        if (tripType == TripType.ROUND_TRIP) {
            roundTripDiscount = baseFare.multiply(ROUND_TRIP_DISCOUNT_PERCENTAGE)
                    .divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);
        }

        BigDecimal totalFare = baseFare
                .add(driverAllowance)
                .add(nightCharge)
                .add(stateTax)
                .subtract(roundTripDiscount);

        return OutstationFareBreakdown.builder()
                .distance(totalDistance)
                .perKmRate(perKmRate)
                .baseFare(baseFare)
                .driverAllowance(driverAllowance)
                .nightCharge(nightCharge)
                .stateTax(stateTax)
                .roundTripDiscount(roundTripDiscount)
                .tollCharges(BigDecimal.ZERO)
                .parkingCharges(BigDecimal.ZERO)
                .promoDiscount(BigDecimal.ZERO)
                .totalFare(totalFare)
                .build();
    }

    // Booking Operations

    @Transactional
    public OutstationBookingResponse createOutstationBooking(OutstationBookingRequest request) {
        // Validate minimum advance booking
        LocalDate today = LocalDate.now();
        if (request.departureDate().isBefore(today.plusDays(1))) {
            throw new InvalidRideStateException("Outstation booking requires minimum 24 hours advance booking");
        }

        // Validate round trip return date
        if (request.tripType() == TripType.ROUND_TRIP) {
            if (request.returnDate() == null) {
                throw new InvalidRideStateException("Return date is required for round trip");
            }
            if (request.returnDate().isBefore(request.departureDate())) {
                throw new InvalidRideStateException("Return date must be after departure date");
            }
        }

        OutstationBooking booking = new OutstationBooking();
        booking.setUserId(request.userId());
        booking.setTripType(request.tripType());
        booking.setVehicleType(request.vehicleType());
        booking.setDepartureDate(request.departureDate());
        booking.setReturnDate(request.returnDate());
        booking.setPassengers(request.passengers() != null ? request.passengers() : 1);
        booking.setPaymentMethod(request.paymentMethod() != null ? request.paymentMethod() : PaymentMethod.CASH);
        booking.setPromoCode(request.promoCode());
        booking.setSpecialInstructions(request.specialInstructions());
        booking.setStatus(OutstationBookingStatus.PENDING);

        BigDecimal distance;

        if (request.routeId() != null) {
            OutstationRoute route = routeRepository.findById(request.routeId())
                    .orElseThrow(() -> new RideNotFoundException("Route not found: " + request.routeId()));
            booking.setRoute(route);
            booking.setFromCity(route.getFromCity());
            booking.setToCity(route.getToCity());
            booking.setFromLatitude(route.getFromLatitude());
            booking.setFromLongitude(route.getFromLongitude());
            booking.setToLatitude(route.getToLatitude());
            booking.setToLongitude(route.getToLongitude());
            distance = route.getDistance();
        } else {
            if (request.fromCity() == null || request.toCity() == null) {
                throw new InvalidRideStateException("From city and to city are required for custom routes");
            }
            booking.setFromCity(request.fromCity());
            booking.setToCity(request.toCity());
            booking.setFromLatitude(request.fromLatitude());
            booking.setFromLongitude(request.fromLongitude());
            booking.setToLatitude(request.toLatitude());
            booking.setToLongitude(request.toLongitude());
            booking.setPickupAddress(request.pickupAddress());
            booking.setDropAddress(request.dropAddress());

            // Calculate distance (placeholder - in real app, use Maps API)
            distance = calculateDistance(
                    request.fromLatitude(), request.fromLongitude(),
                    request.toLatitude(), request.toLongitude());
        }

        booking.setDistance(distance);

        int tripDays = calculateTripDays(request.tripType(), request.departureDate(), request.returnDate());
        BigDecimal perKmRate = getPerKmRate(request.vehicleType());
        booking.setPerKmRate(perKmRate);
        booking.setDriverAllowance(DRIVER_ALLOWANCE_PER_DAY.multiply(new BigDecimal(tripDays)));

        OutstationFareBreakdown fareBreakdown = calculateFareBreakdown(
                distance, perKmRate, tripDays, request.tripType(), false);

        booking.setEstimatedFare(fareBreakdown.totalFare());
        booking.setStateTax(fareBreakdown.stateTax());
        if (request.tripType() == TripType.ROUND_TRIP) {
            booking.setDiscount(fareBreakdown.roundTripDiscount());
        }

        OutstationBooking savedBooking = bookingRepository.save(booking);

        // Publish event for driver matching
        kafkaTemplate.send("outstation-bookings", "outstation.booking.created",
                mapToBookingResponse(savedBooking));

        return mapToBookingResponse(savedBooking);
    }

    public OutstationBookingResponse getBooking(Long bookingId) {
        OutstationBooking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RideNotFoundException("Booking not found: " + bookingId));
        return mapToBookingResponse(booking);
    }

    public List<OutstationBookingResponse> getUserBookings(Long userId) {
        return bookingRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::mapToBookingResponse)
                .toList();
    }

    public List<OutstationBookingResponse> getActiveUserBookings(Long userId) {
        List<OutstationBookingStatus> activeStatuses = List.of(
                OutstationBookingStatus.PENDING,
                OutstationBookingStatus.CONFIRMED,
                OutstationBookingStatus.DRIVER_ASSIGNED,
                OutstationBookingStatus.IN_PROGRESS
        );
        return bookingRepository.findByUserIdAndStatusIn(userId, activeStatuses)
                .stream()
                .map(this::mapToBookingResponse)
                .toList();
    }

    @Transactional
    public OutstationBookingResponse confirmBooking(Long bookingId) {
        OutstationBooking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RideNotFoundException("Booking not found: " + bookingId));

        if (booking.getStatus() != OutstationBookingStatus.PENDING) {
            throw new InvalidRideStateException("Only pending bookings can be confirmed");
        }

        booking.setStatus(OutstationBookingStatus.CONFIRMED);
        booking.setConfirmedAt(LocalDateTime.now());

        OutstationBooking savedBooking = bookingRepository.save(booking);
        kafkaTemplate.send("outstation-bookings", "outstation.booking.confirmed",
                mapToBookingResponse(savedBooking));

        return mapToBookingResponse(savedBooking);
    }

    @Transactional
    public OutstationBookingResponse assignOutstationDriver(Long bookingId, Long driverId,
            String driverName, String driverPhone, String vehicleNumber, String vehicleModel) {

        OutstationBooking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RideNotFoundException("Booking not found: " + bookingId));

        if (booking.getStatus() != OutstationBookingStatus.PENDING &&
            booking.getStatus() != OutstationBookingStatus.CONFIRMED) {
            throw new InvalidRideStateException("Cannot assign driver to booking in status: " + booking.getStatus());
        }

        booking.setDriverId(driverId);
        booking.setDriverName(driverName);
        booking.setDriverPhone(driverPhone);
        booking.setVehicleNumber(vehicleNumber);
        booking.setVehicleModel(vehicleModel);
        booking.setStatus(OutstationBookingStatus.DRIVER_ASSIGNED);
        booking.setDriverAssignedAt(LocalDateTime.now());

        OutstationBooking savedBooking = bookingRepository.save(booking);
        kafkaTemplate.send("outstation-bookings", "outstation.driver.assigned",
                mapToBookingResponse(savedBooking));

        return mapToBookingResponse(savedBooking);
    }

    @Transactional
    public OutstationBookingResponse startTrip(Long bookingId) {
        OutstationBooking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RideNotFoundException("Booking not found: " + bookingId));

        if (booking.getStatus() != OutstationBookingStatus.DRIVER_ASSIGNED) {
            throw new InvalidRideStateException("Cannot start trip for booking in status: " + booking.getStatus());
        }

        booking.setStatus(OutstationBookingStatus.IN_PROGRESS);
        booking.setStartedAt(LocalDateTime.now());

        OutstationBooking savedBooking = bookingRepository.save(booking);
        kafkaTemplate.send("outstation-bookings", "outstation.trip.started",
                mapToBookingResponse(savedBooking));

        return mapToBookingResponse(savedBooking);
    }

    @Transactional
    public OutstationBookingResponse completeTrip(Long bookingId, BigDecimal actualFare,
            BigDecimal tollCharges, BigDecimal parkingCharges) {

        OutstationBooking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RideNotFoundException("Booking not found: " + bookingId));

        if (booking.getStatus() != OutstationBookingStatus.IN_PROGRESS) {
            throw new InvalidRideStateException("Cannot complete trip for booking in status: " + booking.getStatus());
        }

        booking.setStatus(OutstationBookingStatus.COMPLETED);
        booking.setActualFare(actualFare);
        booking.setTollCharges(tollCharges != null ? tollCharges : BigDecimal.ZERO);
        booking.setParkingCharges(parkingCharges != null ? parkingCharges : BigDecimal.ZERO);
        booking.setCompletedAt(LocalDateTime.now());

        OutstationBooking savedBooking = bookingRepository.save(booking);
        kafkaTemplate.send("outstation-bookings", "outstation.trip.completed",
                mapToBookingResponse(savedBooking));

        return mapToBookingResponse(savedBooking);
    }

    @Transactional
    public OutstationBookingResponse cancelBooking(Long bookingId, String reason) {
        OutstationBooking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RideNotFoundException("Booking not found: " + bookingId));

        List<OutstationBookingStatus> cancellableStatuses = List.of(
                OutstationBookingStatus.PENDING,
                OutstationBookingStatus.CONFIRMED,
                OutstationBookingStatus.DRIVER_ASSIGNED
        );

        if (!cancellableStatuses.contains(booking.getStatus())) {
            throw new InvalidRideStateException("Cannot cancel booking in status: " + booking.getStatus());
        }

        booking.setStatus(OutstationBookingStatus.CANCELLED);
        booking.setCancellationReason(reason);
        booking.setCancelledAt(LocalDateTime.now());

        OutstationBooking savedBooking = bookingRepository.save(booking);
        kafkaTemplate.send("outstation-bookings", "outstation.booking.cancelled",
                mapToBookingResponse(savedBooking));

        return mapToBookingResponse(savedBooking);
    }

    @Transactional
    public void rateBooking(Long bookingId, Integer rating, String feedback) {
        OutstationBooking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RideNotFoundException("Booking not found: " + bookingId));

        if (booking.getStatus() != OutstationBookingStatus.COMPLETED) {
            throw new InvalidRideStateException("Can only rate completed bookings");
        }

        booking.setUserRating(rating);
        booking.setUserFeedback(feedback);
        bookingRepository.save(booking);

        if (booking.getDriverId() != null) {
            kafkaTemplate.send("rating-events", "outstation.driver.rated",
                    new RatingEvent(booking.getDriverId(), rating, feedback));
        }
    }

    // Admin Operations

    public List<OutstationBookingResponse> getAllBookings() {
        return bookingRepository.findAll()
                .stream()
                .map(this::mapToBookingResponse)
                .toList();
    }

    public List<OutstationBookingResponse> getBookingsByStatus(OutstationBookingStatus status) {
        return bookingRepository.findByStatusOrderByDepartureDateAsc(status)
                .stream()
                .map(this::mapToBookingResponse)
                .toList();
    }

    public List<OutstationBookingResponse> getPendingBookingsForAssignment() {
        List<OutstationBookingStatus> statuses = List.of(
                OutstationBookingStatus.PENDING,
                OutstationBookingStatus.CONFIRMED
        );
        return bookingRepository.findPendingBookingsForDriverAssignment(statuses, LocalDate.now())
                .stream()
                .map(this::mapToBookingResponse)
                .toList();
    }

    public List<OutstationBookingResponse> getUpcomingBookings(int daysAhead) {
        LocalDate from = LocalDate.now();
        LocalDate to = from.plusDays(daysAhead);
        return bookingRepository.findByDepartureDateBetweenOrderByDepartureDateAsc(from, to)
                .stream()
                .map(this::mapToBookingResponse)
                .toList();
    }

    // Route Management

    @Transactional
    public OutstationRouteResponse createRoute(OutstationRoute route) {
        OutstationRoute savedRoute = routeRepository.save(route);
        return mapToRouteResponse(savedRoute);
    }

    @Transactional
    public OutstationRouteResponse updateRoute(Long routeId, OutstationRoute updatedRoute) {
        OutstationRoute route = routeRepository.findById(routeId)
                .orElseThrow(() -> new RideNotFoundException("Route not found: " + routeId));

        route.setFromCity(updatedRoute.getFromCity());
        route.setToCity(updatedRoute.getToCity());
        route.setFromLatitude(updatedRoute.getFromLatitude());
        route.setFromLongitude(updatedRoute.getFromLongitude());
        route.setToLatitude(updatedRoute.getToLatitude());
        route.setToLongitude(updatedRoute.getToLongitude());
        route.setDistance(updatedRoute.getDistance());
        route.setEstimatedDuration(updatedRoute.getEstimatedDuration());
        route.setBasePrice(updatedRoute.getBasePrice());
        route.setPopular(updatedRoute.isPopular());
        route.setImageUrl(updatedRoute.getImageUrl());
        route.setDescription(updatedRoute.getDescription());
        route.setActive(updatedRoute.isActive());

        OutstationRoute savedRoute = routeRepository.save(route);
        return mapToRouteResponse(savedRoute);
    }

    @Transactional
    public void deleteRoute(Long routeId) {
        OutstationRoute route = routeRepository.findById(routeId)
                .orElseThrow(() -> new RideNotFoundException("Route not found: " + routeId));
        route.setActive(false);
        routeRepository.save(route);
    }

    // Helper Methods

    private int calculateTripDays(TripType tripType, LocalDate departureDate, LocalDate returnDate) {
        if (tripType == TripType.ONE_WAY || returnDate == null) {
            return 1;
        }
        return (int) ChronoUnit.DAYS.between(departureDate, returnDate) + 1;
    }

    private BigDecimal getPerKmRate(VehicleType vehicleType) {
        return fareRepository.findByVehicleTypeAndActiveTrue(vehicleType)
                .map(OutstationFare::getPerKmRate)
                .orElseGet(() -> switch (vehicleType) {
                    case SEDAN -> SEDAN_PER_KM;
                    case SUV -> SUV_PER_KM;
                    case PREMIUM -> PREMIUM_PER_KM;
                    default -> SEDAN_PER_KM;
                });
    }

    private BigDecimal calculateDistance(Double lat1, Double lon1, Double lat2, Double lon2) {
        if (lat1 == null || lon1 == null || lat2 == null || lon2 == null) {
            return new BigDecimal("100"); // Default distance
        }

        // Haversine formula (simplified)
        double earthRadius = 6371; // km
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                   Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2)) *
                   Math.sin(dLon / 2) * Math.sin(dLon / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        double distance = earthRadius * c;

        // Add 20% for road distance approximation
        return new BigDecimal(distance * 1.2).setScale(2, RoundingMode.HALF_UP);
    }

    private OutstationRouteResponse mapToRouteResponse(OutstationRoute route) {
        return new OutstationRouteResponse(
                route.getId(),
                route.getFromCity(),
                route.getToCity(),
                route.getFromLatitude(),
                route.getFromLongitude(),
                route.getToLatitude(),
                route.getToLongitude(),
                route.getDistance(),
                route.getEstimatedDuration(),
                route.getBasePrice(),
                route.isPopular(),
                route.getImageUrl(),
                route.getDescription()
        );
    }

    private OutstationBookingResponse mapToBookingResponse(OutstationBooking booking) {
        int tripDays = booking.getTripDays();

        OutstationFareBreakdown fareBreakdown = OutstationFareBreakdown.builder()
                .distance(booking.getDistance())
                .perKmRate(booking.getPerKmRate())
                .baseFare(booking.getDistance().multiply(booking.getPerKmRate()))
                .driverAllowance(booking.getDriverAllowance())
                .nightCharge(booking.getNightCharge())
                .stateTax(booking.getStateTax())
                .roundTripDiscount(booking.getDiscount())
                .tollCharges(booking.getTollCharges())
                .parkingCharges(booking.getParkingCharges())
                .promoDiscount(BigDecimal.ZERO)
                .totalFare(booking.getEstimatedFare())
                .build();

        return new OutstationBookingResponse(
                booking.getId(),
                booking.getUserId(),
                booking.getRoute() != null ? booking.getRoute().getId() : null,
                booking.getEffectiveFromCity(),
                booking.getEffectiveToCity(),
                booking.getPickupAddress(),
                booking.getDropAddress(),
                booking.getTripType(),
                booking.getVehicleType(),
                booking.getDepartureDate(),
                booking.getReturnDate(),
                booking.getPassengers(),
                booking.getStatus(),
                booking.getDriverId(),
                booking.getDriverName(),
                booking.getDriverPhone(),
                booking.getVehicleNumber(),
                booking.getVehicleModel(),
                booking.getDistance(),
                booking.getEstimatedFare(),
                booking.getActualFare(),
                fareBreakdown,
                booking.getPaymentMethod(),
                booking.getSpecialInstructions(),
                booking.getCreatedAt(),
                booking.getConfirmedAt(),
                booking.getDriverAssignedAt(),
                booking.getStartedAt(),
                booking.getCompletedAt(),
                booking.getCancelledAt(),
                booking.getCancellationReason()
        );
    }

    public record RatingEvent(Long targetId, Integer rating, String feedback) {}
}

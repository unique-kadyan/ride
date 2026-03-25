package com.ride.enjoy.booking.service;

import com.ride.enjoy.booking.dto.ScheduledRideRequest;
import com.ride.enjoy.booking.dto.RideResponse;
import com.ride.enjoy.booking.entity.Ride;
import com.ride.enjoy.booking.repository.RideRepository;
import com.ride.enjoy.common.enums.RideStatus;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;

@Service
public class SchedulingService {

    private static final Logger log = LoggerFactory.getLogger(SchedulingService.class);
    private static final int DRIVER_ASSIGNMENT_MINUTES_BEFORE = 30;
    private static final int USER_REMINDER_MINUTES_BEFORE = 60;
    private static final BigDecimal SCHEDULED_RIDE_PREMIUM_PERCENT = new BigDecimal("0.10"); // 10% premium

    private final RideRepository rideRepository;
    private final RideService rideService;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    public SchedulingService(RideRepository rideRepository, RideService rideService,
                            KafkaTemplate<String, Object> kafkaTemplate) {
        this.rideRepository = rideRepository;
        this.rideService = rideService;
        this.kafkaTemplate = kafkaTemplate;
    }

    @Transactional
    public RideResponse scheduleRide(ScheduledRideRequest request) {
        validateScheduledTime(request.scheduledPickupTime());

        Ride ride = new Ride();
        ride.setUserId(request.userId());
        ride.setVehicleType(request.vehicleType());
        ride.setPickupLatitude(request.pickupLatitude());
        ride.setPickupLongitude(request.pickupLongitude());
        ride.setPickupAddress(request.pickupAddress());
        ride.setDropLatitude(request.dropLatitude());
        ride.setDropLongitude(request.dropLongitude());
        ride.setDropAddress(request.dropAddress());
        ride.setScheduled(true);
        ride.setScheduledPickupTime(request.scheduledPickupTime());
        ride.setStatus(RideStatus.SCHEDULED);

        if (request.paymentMethod() != null) {
            ride.setPaymentMethod(request.paymentMethod());
        }
        if (request.promoCode() != null) {
            ride.setPromoCode(request.promoCode());
        }

        // Calculate estimated fare with scheduled ride premium
        BigDecimal baseFare = calculateEstimatedFare(ride);
        BigDecimal premium = baseFare.multiply(SCHEDULED_RIDE_PREMIUM_PERCENT);
        ride.setScheduledRidePremium(premium);
        ride.setEstimatedFare(baseFare.add(premium));

        Ride savedRide = rideRepository.save(ride);

        log.info("Scheduled ride created: {} for pickup at {}", savedRide.getId(), request.scheduledPickupTime());

        // Send confirmation notification
        sendScheduleConfirmation(savedRide);

        return mapToResponse(savedRide);
    }

    @Transactional
    public RideResponse rescheduleRide(Long rideId, LocalDateTime newPickupTime) {
        validateScheduledTime(newPickupTime);

        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new IllegalArgumentException("Ride not found: " + rideId));

        if (!ride.isScheduled()) {
            throw new IllegalStateException("Cannot reschedule a non-scheduled ride");
        }

        if (ride.getStatus() != RideStatus.SCHEDULED) {
            throw new IllegalStateException("Can only reschedule rides in SCHEDULED status");
        }

        ride.setScheduledPickupTime(newPickupTime);
        ride.setDriverNotifiedForScheduled(false);
        ride.setScheduledReminderSentAt(null);

        Ride savedRide = rideRepository.save(ride);

        log.info("Ride {} rescheduled to {}", rideId, newPickupTime);

        return mapToResponse(savedRide);
    }

    @Transactional
    public void cancelScheduledRide(Long rideId, String reason) {
        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new IllegalArgumentException("Ride not found: " + rideId));

        if (!ride.isScheduled()) {
            throw new IllegalStateException("This is not a scheduled ride");
        }

        if (ride.getStatus() != RideStatus.SCHEDULED) {
            throw new IllegalStateException("Can only cancel rides in SCHEDULED status");
        }

        ride.setStatus(RideStatus.CANCELLED_BY_USER);
        ride.setCancellationReason(reason);
        ride.setCancelledAt(LocalDateTime.now());

        rideRepository.save(ride);

        log.info("Scheduled ride {} cancelled", rideId);
    }

    public List<RideResponse> getUserScheduledRides(Long userId) {
        List<Ride> rides = rideRepository.findByUserIdAndScheduledTrueAndStatus(userId, RideStatus.SCHEDULED);
        return rides.stream().map(this::mapToResponse).toList();
    }

    public List<RideResponse> getUpcomingScheduledRides(int hoursAhead) {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime until = now.plusHours(hoursAhead);

        List<Ride> rides = rideRepository.findScheduledRidesBetween(now, until);
        return rides.stream().map(this::mapToResponse).toList();
    }

    /**
     * Scheduled job to process scheduled rides for driver assignment.
     * Runs every minute to check for rides that need driver assignment.
     */
    @Scheduled(fixedRate = 60000) // Every minute
    @Transactional
    public void processScheduledRidesForDriverAssignment() {
        LocalDateTime assignmentThreshold = LocalDateTime.now().plusMinutes(DRIVER_ASSIGNMENT_MINUTES_BEFORE);

        List<Ride> ridesToAssign = rideRepository.findScheduledRidesReadyForAssignment(assignmentThreshold);

        for (Ride ride : ridesToAssign) {
            if (!ride.isDriverNotifiedForScheduled()) {
                log.info("Processing scheduled ride {} for driver assignment", ride.getId());

                // Change status to start searching for driver
                ride.setStatus(RideStatus.SEARCHING_DRIVER);
                ride.setDriverNotifiedForScheduled(true);
                rideRepository.save(ride);

                // Publish event to matching service
                kafkaTemplate.send("ride-requests", ride.getId().toString(), new RideRequestEvent(
                        ride.getId(),
                        ride.getPickupLatitude(),
                        ride.getPickupLongitude(),
                        ride.getVehicleType().name(),
                        true // isScheduled
                ));
            }
        }
    }

    /**
     * Scheduled job to send reminders to users about their upcoming scheduled rides.
     * Runs every 5 minutes.
     */
    @Scheduled(fixedRate = 300000) // Every 5 minutes
    @Transactional
    public void sendUserReminders() {
        LocalDateTime reminderThreshold = LocalDateTime.now().plusMinutes(USER_REMINDER_MINUTES_BEFORE);

        List<Ride> ridesForReminder = rideRepository.findScheduledRidesNeedingReminder(reminderThreshold);

        for (Ride ride : ridesForReminder) {
            if (ride.getScheduledReminderSentAt() == null) {
                log.info("Sending reminder for scheduled ride {}", ride.getId());

                // Send notification to user
                kafkaTemplate.send("user-notifications", new UserNotification(
                        ride.getUserId(),
                        "SCHEDULED_RIDE_REMINDER",
                        "Your ride to " + ride.getDropAddress() + " is scheduled for " +
                                ride.getScheduledPickupTime().toString()
                ));

                ride.setScheduledReminderSentAt(LocalDateTime.now());
                rideRepository.save(ride);
            }
        }
    }

    private void validateScheduledTime(LocalDateTime scheduledTime) {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime minScheduleTime = now.plusHours(1);
        LocalDateTime maxScheduleTime = now.plusDays(7);

        if (scheduledTime.isBefore(minScheduleTime)) {
            throw new IllegalArgumentException("Scheduled rides must be at least 1 hour in advance");
        }

        if (scheduledTime.isAfter(maxScheduleTime)) {
            throw new IllegalArgumentException("Scheduled rides cannot be more than 7 days in advance");
        }
    }

    private BigDecimal calculateEstimatedFare(Ride ride) {
        // This would typically call the pricing service
        // For now, using a simple calculation
        double distance = calculateDistance(
                ride.getPickupLatitude(), ride.getPickupLongitude(),
                ride.getDropLatitude(), ride.getDropLongitude()
        );

        BigDecimal baseFare = switch (ride.getVehicleType()) {
            case MINI -> new BigDecimal("30");
            case SEDAN -> new BigDecimal("50");
            case SUV -> new BigDecimal("80");
            case PREMIUM -> new BigDecimal("100");
            case AUTO -> new BigDecimal("25");
            case BIKE -> new BigDecimal("15");
        };

        BigDecimal perKmRate = switch (ride.getVehicleType()) {
            case MINI -> new BigDecimal("12");
            case SEDAN -> new BigDecimal("15");
            case SUV -> new BigDecimal("20");
            case PREMIUM -> new BigDecimal("25");
            case AUTO -> new BigDecimal("10");
            case BIKE -> new BigDecimal("6");
        };

        return baseFare.add(perKmRate.multiply(BigDecimal.valueOf(distance)));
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

    private void sendScheduleConfirmation(Ride ride) {
        kafkaTemplate.send("user-notifications", new UserNotification(
                ride.getUserId(),
                "SCHEDULED_RIDE_CONFIRMED",
                "Your ride to " + ride.getDropAddress() + " has been scheduled for " +
                        ride.getScheduledPickupTime().toString() + ". Estimated fare: ₹" + ride.getEstimatedFare()
        ));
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

    // Inner record classes for Kafka events
    public record RideRequestEvent(Long rideId, Double pickupLat, Double pickupLon,
                                   String vehicleType, boolean isScheduled) {}

    public record UserNotification(Long userId, String type, String message) {}
}

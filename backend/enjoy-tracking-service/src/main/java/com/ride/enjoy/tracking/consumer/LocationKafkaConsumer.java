package com.ride.enjoy.tracking.consumer;

import com.ride.enjoy.tracking.dto.LocationUpdateDTO;
import com.ride.enjoy.tracking.service.DriverLocationService;
import com.ride.enjoy.tracking.service.RideTrackingService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
public class LocationKafkaConsumer {

    private static final Logger log = LoggerFactory.getLogger(LocationKafkaConsumer.class);

    private final DriverLocationService driverLocationService;
    private final RideTrackingService rideTrackingService;

    public LocationKafkaConsumer(
            DriverLocationService driverLocationService,
            RideTrackingService rideTrackingService) {
        this.driverLocationService = driverLocationService;
        this.rideTrackingService = rideTrackingService;
    }

    @KafkaListener(
        topics = "${kafka.topics.driver-location:driver-location-updates}",
        groupId = "${spring.kafka.consumer.group-id:tracking-service}",
        containerFactory = "locationKafkaListenerContainerFactory"
    )
    public void consumeLocationUpdate(LocationUpdateDTO locationUpdate) {
        log.debug("Received location update from Kafka for driver: {}", locationUpdate.driverId());

        try {
            // Update driver location
            driverLocationService.updateLocation(locationUpdate);

            // If there's an active ride, update the ride tracking
            if (locationUpdate.activeRideId() != null) {
                rideTrackingService.updateDriverLocation(
                    locationUpdate.activeRideId(),
                    locationUpdate.driverId()
                );
            }
        } catch (Exception e) {
            log.error("Error processing location update for driver: {}",
                locationUpdate.driverId(), e);
        }
    }

    @KafkaListener(
        topics = "${kafka.topics.ride-events:ride-events}",
        groupId = "${spring.kafka.consumer.group-id:tracking-service}"
    )
    public void consumeRideEvent(RideEventMessage event) {
        log.info("Received ride event: {} for ride: {}", event.eventType(), event.rideId());

        try {
            switch (event.eventType()) {
                case "DRIVER_ASSIGNED" -> handleDriverAssigned(event);
                case "RIDE_STARTED" -> handleRideStarted(event);
                case "RIDE_COMPLETED" -> handleRideCompleted(event);
                case "RIDE_CANCELLED" -> handleRideCancelled(event);
                default -> log.debug("Unhandled ride event type: {}", event.eventType());
            }
        } catch (Exception e) {
            log.error("Error processing ride event: {} for ride: {}",
                event.eventType(), event.rideId(), e);
        }
    }

    private void handleDriverAssigned(RideEventMessage event) {
        if (event.driverId() != null) {
            driverLocationService.setActiveRide(event.driverId(), event.rideId());
            rideTrackingService.updateRideStatus(event.rideId(), "DRIVER_ASSIGNED");
        }
    }

    private void handleRideStarted(RideEventMessage event) {
        rideTrackingService.updateRideStatus(event.rideId(), "IN_PROGRESS");
    }

    private void handleRideCompleted(RideEventMessage event) {
        if (event.driverId() != null) {
            rideTrackingService.endTracking(event.rideId(), event.driverId());
        }
    }

    private void handleRideCancelled(RideEventMessage event) {
        if (event.driverId() != null) {
            rideTrackingService.endTracking(event.rideId(), event.driverId());
        }
    }

    public record RideEventMessage(
        java.util.UUID rideId,
        java.util.UUID driverId,
        java.util.UUID userId,
        String eventType,
        java.time.Instant timestamp
    ) {}
}

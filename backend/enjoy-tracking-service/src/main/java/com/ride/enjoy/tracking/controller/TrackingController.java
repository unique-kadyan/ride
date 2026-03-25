package com.ride.enjoy.tracking.controller;

import com.ride.enjoy.tracking.dto.*;
import com.ride.enjoy.tracking.service.DriverLocationService;
import com.ride.enjoy.tracking.service.RideTrackingService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.messaging.simp.annotation.SubscribeMapping;
import org.springframework.stereotype.Controller;

import java.util.UUID;

@Controller
public class TrackingController {

    private static final Logger log = LoggerFactory.getLogger(TrackingController.class);

    private final DriverLocationService driverLocationService;
    private final RideTrackingService rideTrackingService;

    public TrackingController(
            DriverLocationService driverLocationService,
            RideTrackingService rideTrackingService) {
        this.driverLocationService = driverLocationService;
        this.rideTrackingService = rideTrackingService;
    }

    /**
     * Handle driver location updates sent from driver app
     * Driver app sends to: /app/location/update
     */
    @MessageMapping("/location/update")
    public void handleLocationUpdate(@Valid @Payload LocationUpdateDTO locationUpdate) {
        log.debug("Received location update from driver: {}", locationUpdate.driverId());
        driverLocationService.updateLocation(locationUpdate);
    }

    /**
     * Handle batch location updates for efficiency
     * Driver app sends to: /app/location/batch
     */
    @MessageMapping("/location/batch")
    public void handleBatchLocationUpdate(@Valid @Payload BatchLocationUpdateDTO batchUpdate) {
        log.debug("Received batch update from driver: {} with {} points",
            batchUpdate.driverId(), batchUpdate.locations().size());
        driverLocationService.processBatchUpdate(batchUpdate);
    }

    /**
     * Subscribe to driver location for a specific ride
     * User app subscribes to: /topic/ride/{rideId}/location
     */
    @SubscribeMapping("/ride/{rideId}/location")
    public DriverLocationDTO subscribeToRideLocation(@DestinationVariable String rideId) {
        log.debug("Subscription to ride location: {}", rideId);
        return rideTrackingService.getRideTracking(UUID.fromString(rideId))
            .map(tracking -> new DriverLocationDTO(
                tracking.driverId(),
                tracking.driverLatitude(),
                tracking.driverLongitude(),
                tracking.driverHeading(),
                null,
                tracking.lastUpdated(),
                tracking.rideId(),
                tracking.etaSeconds(),
                null
            ))
            .orElse(null);
    }

    /**
     * Subscribe to full ride tracking info
     * User app subscribes to: /topic/ride/{rideId}/tracking
     */
    @SubscribeMapping("/ride/{rideId}/tracking")
    public RideTrackingDTO subscribeToRideTracking(@DestinationVariable String rideId) {
        log.debug("Subscription to ride tracking: {}", rideId);
        return rideTrackingService.getRideTracking(UUID.fromString(rideId)).orElse(null);
    }

    /**
     * Subscribe to driver location updates
     * Used by admin dashboard or for debugging
     */
    @SubscribeMapping("/driver/{driverId}/location")
    public DriverLocationDTO subscribeToDriverLocation(@DestinationVariable String driverId) {
        log.debug("Subscription to driver location: {}", driverId);
        return driverLocationService.getDriverLocation(UUID.fromString(driverId)).orElse(null);
    }

    /**
     * Start tracking for a new ride
     * Called when driver accepts a ride
     */
    @MessageMapping("/tracking/start")
    public void startRideTracking(@Valid @Payload RideTrackingDTO rideTracking) {
        log.info("Starting tracking for ride: {}", rideTracking.rideId());
        rideTrackingService.startTracking(rideTracking);
    }

    /**
     * Update ride status
     */
    @MessageMapping("/tracking/status")
    @SendTo("/topic/ride/{rideId}/status")
    public RideTrackingService.RideStatusUpdate updateRideStatus(@Payload RideStatusRequest request) {
        log.info("Updating ride status: {} to {}", request.rideId(), request.status());
        rideTrackingService.updateRideStatus(request.rideId(), request.status());
        return new RideTrackingService.RideStatusUpdate(
            request.rideId(),
            request.status(),
            java.time.Instant.now()
        );
    }

    /**
     * End tracking for a completed ride
     */
    @MessageMapping("/tracking/end")
    public void endRideTracking(@Payload RideEndRequest request) {
        log.info("Ending tracking for ride: {}", request.rideId());
        rideTrackingService.endTracking(request.rideId(), request.driverId());
    }

    public record RideStatusRequest(UUID rideId, String status) {}
    public record RideEndRequest(UUID rideId, UUID driverId) {}
}

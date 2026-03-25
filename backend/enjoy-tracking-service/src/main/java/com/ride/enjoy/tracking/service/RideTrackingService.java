package com.ride.enjoy.tracking.service;

import com.ride.enjoy.tracking.dto.DriverLocationDTO;
import com.ride.enjoy.tracking.dto.RideTrackingDTO;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

@Service
public class RideTrackingService {

    private static final Logger log = LoggerFactory.getLogger(RideTrackingService.class);

    private static final String RIDE_TRACKING_KEY_PREFIX = "ride:tracking:";
    private static final String RIDE_STATUS_KEY_PREFIX = "ride:status:";
    private static final long TRACKING_TTL_SECONDS = 3600; // 1 hour

    private final RedisTemplate<String, Object> redisTemplate;
    private final SimpMessagingTemplate messagingTemplate;
    private final DriverLocationService driverLocationService;
    private final EtaCalculationService etaService;

    public RideTrackingService(
            RedisTemplate<String, Object> redisTemplate,
            SimpMessagingTemplate messagingTemplate,
            DriverLocationService driverLocationService,
            EtaCalculationService etaService) {
        this.redisTemplate = redisTemplate;
        this.messagingTemplate = messagingTemplate;
        this.driverLocationService = driverLocationService;
        this.etaService = etaService;
    }

    public void startTracking(RideTrackingDTO rideTracking) {
        log.info("Starting tracking for ride: {}", rideTracking.rideId());

        // Store ride tracking info in Redis
        String key = RIDE_TRACKING_KEY_PREFIX + rideTracking.rideId();
        redisTemplate.opsForValue().set(key, rideTracking, TRACKING_TTL_SECONDS, TimeUnit.SECONDS);

        // Set active ride for driver
        driverLocationService.setActiveRide(rideTracking.driverId(), rideTracking.rideId());

        // Update ride status
        updateRideStatus(rideTracking.rideId(), rideTracking.rideStatus());

        // Send initial tracking data to subscribers
        broadcastRideUpdate(rideTracking);
    }

    public void updateRideStatus(UUID rideId, String status) {
        String key = RIDE_STATUS_KEY_PREFIX + rideId;
        redisTemplate.opsForValue().set(key, status, TRACKING_TTL_SECONDS, TimeUnit.SECONDS);

        // Broadcast status update
        messagingTemplate.convertAndSend(
            "/topic/ride/" + rideId + "/status",
            new RideStatusUpdate(rideId, status, Instant.now())
        );
    }

    public Optional<String> getRideStatus(UUID rideId) {
        String key = RIDE_STATUS_KEY_PREFIX + rideId;
        Object status = redisTemplate.opsForValue().get(key);
        return Optional.ofNullable(status).map(Object::toString);
    }

    public Optional<RideTrackingDTO> getRideTracking(UUID rideId) {
        String key = RIDE_TRACKING_KEY_PREFIX + rideId;
        Object cached = redisTemplate.opsForValue().get(key);

        if (cached instanceof RideTrackingDTO dto) {
            // Get latest driver location
            Optional<DriverLocationDTO> driverLocation =
                driverLocationService.getDriverLocation(dto.driverId());

            if (driverLocation.isPresent()) {
                DriverLocationDTO loc = driverLocation.get();

                // Calculate ETA to destination based on ride status
                Double destLat = isDriverHeadingToPickup(dto.rideStatus())
                    ? dto.pickupLatitude()
                    : dto.dropLatitude();
                Double destLon = isDriverHeadingToPickup(dto.rideStatus())
                    ? dto.pickupLongitude()
                    : dto.dropLongitude();

                Integer eta = etaService.calculateEta(
                    loc.latitude(), loc.longitude(),
                    destLat, destLon
                );

                return Optional.of(new RideTrackingDTO(
                    dto.rideId(),
                    dto.driverId(),
                    dto.driverName(),
                    dto.driverPhoto(),
                    dto.vehicleNumber(),
                    dto.vehicleModel(),
                    dto.driverRating(),
                    loc.latitude(),
                    loc.longitude(),
                    loc.heading(),
                    dto.pickupLatitude(),
                    dto.pickupLongitude(),
                    dto.dropLatitude(),
                    dto.dropLongitude(),
                    eta,
                    dto.rideStatus(),
                    loc.timestamp()
                ));
            }
            return Optional.of(dto);
        }

        return Optional.empty();
    }

    public void updateDriverLocation(UUID rideId, UUID driverId) {
        Optional<RideTrackingDTO> tracking = getRideTracking(rideId);

        tracking.ifPresent(dto -> {
            Optional<DriverLocationDTO> location = driverLocationService.getDriverLocation(driverId);

            location.ifPresent(loc -> {
                // Calculate ETA
                Double destLat = isDriverHeadingToPickup(dto.rideStatus())
                    ? dto.pickupLatitude()
                    : dto.dropLatitude();
                Double destLon = isDriverHeadingToPickup(dto.rideStatus())
                    ? dto.pickupLongitude()
                    : dto.dropLongitude();

                Integer eta = etaService.calculateEta(
                    loc.latitude(), loc.longitude(),
                    destLat, destLon
                );

                RideTrackingDTO updatedTracking = new RideTrackingDTO(
                    dto.rideId(),
                    dto.driverId(),
                    dto.driverName(),
                    dto.driverPhoto(),
                    dto.vehicleNumber(),
                    dto.vehicleModel(),
                    dto.driverRating(),
                    loc.latitude(),
                    loc.longitude(),
                    loc.heading(),
                    dto.pickupLatitude(),
                    dto.pickupLongitude(),
                    dto.dropLatitude(),
                    dto.dropLongitude(),
                    eta,
                    dto.rideStatus(),
                    Instant.now()
                );

                // Update cache
                String key = RIDE_TRACKING_KEY_PREFIX + rideId;
                redisTemplate.opsForValue().set(key, updatedTracking, TRACKING_TTL_SECONDS, TimeUnit.SECONDS);

                // Broadcast update
                broadcastRideUpdate(updatedTracking);
            });
        });
    }

    public void endTracking(UUID rideId, UUID driverId) {
        log.info("Ending tracking for ride: {}", rideId);

        // Clear from Redis
        String trackingKey = RIDE_TRACKING_KEY_PREFIX + rideId;
        String statusKey = RIDE_STATUS_KEY_PREFIX + rideId;

        redisTemplate.delete(trackingKey);
        redisTemplate.delete(statusKey);

        // Clear active ride for driver
        driverLocationService.clearActiveRide(driverId);

        // Broadcast ride completed
        messagingTemplate.convertAndSend(
            "/topic/ride/" + rideId + "/status",
            new RideStatusUpdate(rideId, "COMPLETED", Instant.now())
        );
    }

    private void broadcastRideUpdate(RideTrackingDTO tracking) {
        String topic = "/topic/ride/" + tracking.rideId() + "/tracking";
        messagingTemplate.convertAndSend(topic, tracking);
    }

    private boolean isDriverHeadingToPickup(String status) {
        return "DRIVER_ASSIGNED".equals(status) ||
               "DRIVER_EN_ROUTE".equals(status) ||
               "DRIVER_ARRIVING".equals(status);
    }

    public record RideStatusUpdate(UUID rideId, String status, Instant timestamp) {}
}

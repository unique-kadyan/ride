package com.ride.enjoy.tracking.service;

import com.ride.enjoy.tracking.dto.BatchLocationUpdateDTO;
import com.ride.enjoy.tracking.dto.DriverLocationDTO;
import com.ride.enjoy.tracking.dto.LocationUpdateDTO;
import com.ride.enjoy.tracking.entity.DriverLocation;
import com.ride.enjoy.tracking.repository.DriverLocationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

@Service
public class DriverLocationService {

    private static final Logger log = LoggerFactory.getLogger(DriverLocationService.class);

    private static final String DRIVER_LOCATION_KEY_PREFIX = "driver:location:";
    private static final String DRIVER_ACTIVE_RIDE_KEY_PREFIX = "driver:active_ride:";
    private static final long LOCATION_TTL_SECONDS = 300; // 5 minutes

    private final DriverLocationRepository locationRepository;
    private final RedisTemplate<String, Object> redisTemplate;
    private final SimpMessagingTemplate messagingTemplate;
    private final EtaCalculationService etaService;

    public DriverLocationService(
            DriverLocationRepository locationRepository,
            RedisTemplate<String, Object> redisTemplate,
            SimpMessagingTemplate messagingTemplate,
            EtaCalculationService etaService) {
        this.locationRepository = locationRepository;
        this.redisTemplate = redisTemplate;
        this.messagingTemplate = messagingTemplate;
        this.etaService = etaService;
    }

    @Transactional
    public void updateLocation(LocationUpdateDTO locationUpdate) {
        log.debug("Updating location for driver: {}", locationUpdate.driverId());

        // Create entity for persistence
        DriverLocation location = new DriverLocation();
        location.setDriverId(locationUpdate.driverId());
        location.setLatitude(locationUpdate.latitude());
        location.setLongitude(locationUpdate.longitude());
        location.setHeading(locationUpdate.heading());
        location.setSpeed(locationUpdate.speed());
        location.setAccuracy(locationUpdate.accuracy());
        location.setTimestamp(locationUpdate.timestamp());
        location.setActiveRideId(locationUpdate.activeRideId());
        location.setIsOnTrip(locationUpdate.isOnTrip());
        location.setIsOnPoolRide(locationUpdate.isOnPoolRide());

        // Save to database
        locationRepository.save(location);

        // Cache in Redis for fast lookups
        cacheLocation(locationUpdate);

        // Broadcast to subscribers
        broadcastLocationUpdate(locationUpdate);
    }

    @Transactional
    public void processBatchUpdate(BatchLocationUpdateDTO batchUpdate) {
        log.debug("Processing batch update for driver: {} with {} locations",
            batchUpdate.driverId(), batchUpdate.locations().size());

        for (BatchLocationUpdateDTO.LocationPoint point : batchUpdate.locations()) {
            DriverLocation location = new DriverLocation();
            location.setDriverId(batchUpdate.driverId());
            location.setLatitude(point.latitude());
            location.setLongitude(point.longitude());
            location.setHeading(point.heading());
            location.setSpeed(point.speed());
            location.setAccuracy(point.accuracy());
            location.setTimestamp(Instant.ofEpochMilli(point.timestamp()));

            locationRepository.save(location);
        }

        // Cache only the latest location
        if (!batchUpdate.locations().isEmpty()) {
            BatchLocationUpdateDTO.LocationPoint latest = batchUpdate.locations()
                .get(batchUpdate.locations().size() - 1);

            LocationUpdateDTO latestUpdate = new LocationUpdateDTO(
                batchUpdate.driverId(),
                latest.latitude(),
                latest.longitude(),
                latest.heading(),
                latest.speed(),
                latest.accuracy(),
                Instant.ofEpochMilli(latest.timestamp()),
                null,
                null,
                null
            );

            cacheLocation(latestUpdate);
            broadcastLocationUpdate(latestUpdate);
        }
    }

    public Optional<DriverLocationDTO> getDriverLocation(UUID driverId) {
        // Try Redis first
        String key = DRIVER_LOCATION_KEY_PREFIX + driverId;
        Object cached = redisTemplate.opsForValue().get(key);

        if (cached != null && cached instanceof DriverLocationDTO dto) {
            return Optional.of(dto);
        }

        // Fall back to database
        return locationRepository.findTopByDriverIdOrderByTimestampDesc(driverId)
            .map(this::toDTO);
    }

    public Optional<DriverLocationDTO> getDriverLocationForRide(UUID driverId, UUID rideId,
            Double destinationLat, Double destinationLon) {
        return getDriverLocation(driverId)
            .map(location -> {
                Integer eta = etaService.calculateEta(
                    location.latitude(),
                    location.longitude(),
                    destinationLat,
                    destinationLon
                );
                return new DriverLocationDTO(
                    location.driverId(),
                    location.latitude(),
                    location.longitude(),
                    location.heading(),
                    location.speed(),
                    location.timestamp(),
                    rideId,
                    eta,
                    location.isOnPoolRide()
                );
            });
    }

    public List<DriverLocationDTO> getLocationHistory(UUID driverId, Duration duration) {
        Instant since = Instant.now().minus(duration);
        return locationRepository.findRecentLocations(driverId, since)
            .stream()
            .map(this::toDTO)
            .toList();
    }

    public List<DriverLocationDTO> getRideTrajectory(UUID rideId) {
        return locationRepository.findByRideId(rideId)
            .stream()
            .map(this::toDTO)
            .toList();
    }

    public void setActiveRide(UUID driverId, UUID rideId) {
        String key = DRIVER_ACTIVE_RIDE_KEY_PREFIX + driverId;
        redisTemplate.opsForValue().set(key, rideId.toString(), LOCATION_TTL_SECONDS, TimeUnit.SECONDS);
    }

    public Optional<UUID> getActiveRide(UUID driverId) {
        String key = DRIVER_ACTIVE_RIDE_KEY_PREFIX + driverId;
        Object value = redisTemplate.opsForValue().get(key);
        if (value != null) {
            return Optional.of(UUID.fromString(value.toString()));
        }
        return Optional.empty();
    }

    public void clearActiveRide(UUID driverId) {
        String key = DRIVER_ACTIVE_RIDE_KEY_PREFIX + driverId;
        redisTemplate.delete(key);
    }

    private void cacheLocation(LocationUpdateDTO locationUpdate) {
        String key = DRIVER_LOCATION_KEY_PREFIX + locationUpdate.driverId();

        DriverLocationDTO dto = new DriverLocationDTO(
            locationUpdate.driverId(),
            locationUpdate.latitude(),
            locationUpdate.longitude(),
            locationUpdate.heading(),
            locationUpdate.speed(),
            locationUpdate.timestamp(),
            locationUpdate.activeRideId(),
            null,
            locationUpdate.isOnPoolRide()
        );

        redisTemplate.opsForValue().set(key, dto, LOCATION_TTL_SECONDS, TimeUnit.SECONDS);
    }

    private void broadcastLocationUpdate(LocationUpdateDTO locationUpdate) {
        // Broadcast to driver-specific topic
        String driverTopic = "/topic/driver/" + locationUpdate.driverId() + "/location";
        messagingTemplate.convertAndSend(driverTopic, locationUpdate);

        // If there's an active ride, also broadcast to ride-specific topic
        if (locationUpdate.activeRideId() != null) {
            String rideTopic = "/topic/ride/" + locationUpdate.activeRideId() + "/location";

            DriverLocationDTO rideUpdate = new DriverLocationDTO(
                locationUpdate.driverId(),
                locationUpdate.latitude(),
                locationUpdate.longitude(),
                locationUpdate.heading(),
                locationUpdate.speed(),
                locationUpdate.timestamp(),
                locationUpdate.activeRideId(),
                null,
                locationUpdate.isOnPoolRide()
            );

            messagingTemplate.convertAndSend(rideTopic, rideUpdate);
        }
    }

    private DriverLocationDTO toDTO(DriverLocation entity) {
        return new DriverLocationDTO(
            entity.getDriverId(),
            entity.getLatitude(),
            entity.getLongitude(),
            entity.getHeading(),
            entity.getSpeed(),
            entity.getTimestamp(),
            entity.getActiveRideId(),
            null,
            entity.getIsOnPoolRide()
        );
    }

    @Scheduled(fixedRate = 3600000) // Every hour
    @Transactional
    public void cleanupOldLocations() {
        log.info("Cleaning up old location data");
        // Keep last 24 hours of data
        Instant cutoff = Instant.now().minus(Duration.ofHours(24));
        // This would need to be optimized for production
        // Consider using batch deletion or archiving
    }
}

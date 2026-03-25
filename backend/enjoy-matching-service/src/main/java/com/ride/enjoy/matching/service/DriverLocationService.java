package com.ride.enjoy.matching.service;

import com.ride.enjoy.matching.dto.DriverLocation;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.core.GeoOperations;
import org.springframework.data.geo.*;
import org.springframework.data.redis.connection.RedisGeoCommands;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.concurrent.TimeUnit;

@Service
public class DriverLocationService {

    private final RedisTemplate<String, Object> redisTemplate;
    private final GeoOperations<String, Object> geoOperations;

    private static final String DRIVER_GEO_KEY = "driver:locations";
    private static final String DRIVER_DATA_KEY = "driver:data:";

    public DriverLocationService(RedisTemplate<String, Object> redisTemplate) {
        this.redisTemplate = redisTemplate;
        this.geoOperations = redisTemplate.opsForGeo();
    }

    public void updateDriverLocation(Long driverId, Double latitude, Double longitude,
                                     Double rating, Integer totalRides, String vehicleType) {
        String driverKey = driverId.toString();

        geoOperations.add(DRIVER_GEO_KEY, new Point(longitude, latitude), driverKey);

        DriverLocation location = new DriverLocation(
                driverId, latitude, longitude, rating, totalRides, vehicleType, LocalDateTime.now()
        );
        redisTemplate.opsForValue().set(DRIVER_DATA_KEY + driverKey, location, 10, TimeUnit.MINUTES);
    }

    public void removeDriver(Long driverId) {
        String driverKey = driverId.toString();
        geoOperations.remove(DRIVER_GEO_KEY, driverKey);
        redisTemplate.delete(DRIVER_DATA_KEY + driverKey);
    }

    public List<DriverLocation> findNearbyDrivers(Double latitude, Double longitude,
                                                   Double radiusKm, String vehicleType) {
        Circle circle = new Circle(new Point(longitude, latitude),
                new Distance(radiusKm, Metrics.KILOMETERS));

        GeoResults<RedisGeoCommands.GeoLocation<Object>> results =
                geoOperations.radius(DRIVER_GEO_KEY, circle,
                        RedisGeoCommands.GeoRadiusCommandArgs.newGeoRadiusArgs()
                                .includeDistance()
                                .includeCoordinates()
                                .sortAscending()
                                .limit(50));

        if (results == null) {
            return List.of();
        }

        return results.getContent().stream()
                .map(result -> {
                    String driverKey = result.getContent().getName().toString();
                    DriverLocation location = (DriverLocation) redisTemplate.opsForValue()
                            .get(DRIVER_DATA_KEY + driverKey);
                    return location;
                })
                .filter(location -> location != null)
                .filter(location -> vehicleType == null || vehicleType.equals(location.vehicleType()))
                .toList();
    }

    public Double getDistance(Double lat1, Double lng1, Long driverId) {
        String driverKey = driverId.toString();
        Distance distance = geoOperations.distance(DRIVER_GEO_KEY,
                new Point(lng1, lat1).toString(), driverKey, Metrics.KILOMETERS);

        if (distance != null) {
            return distance.getValue();
        }
        return null;
    }
}

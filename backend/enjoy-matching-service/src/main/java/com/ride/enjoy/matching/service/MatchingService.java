package com.ride.enjoy.matching.service;

import com.ride.enjoy.matching.dto.*;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;

@Service
public class MatchingService {

    private final DriverLocationService locationService;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    private static final int AVERAGE_SPEED_KMH = 25;
    private static final double DEFAULT_RADIUS_KM = 5.0;

    public MatchingService(DriverLocationService locationService,
                           KafkaTemplate<String, Object> kafkaTemplate) {
        this.locationService = locationService;
        this.kafkaTemplate = kafkaTemplate;
    }

    public MatchResult findMatchingDrivers(MatchRequest request) {
        double radiusKm = request.maxRadiusKm() != null ? request.maxRadiusKm() : DEFAULT_RADIUS_KM;

        List<DriverLocation> nearbyDrivers = locationService.findNearbyDrivers(
                request.pickupLatitude(),
                request.pickupLongitude(),
                radiusKm,
                request.vehicleType()
        );

        if (nearbyDrivers.isEmpty()) {
            return new MatchResult(request.rideId(), List.of(), false, "No drivers available nearby");
        }

        List<MatchedDriver> rankedDrivers = nearbyDrivers.stream()
                .map(driver -> scoreDriver(driver, request.pickupLatitude(), request.pickupLongitude()))
                .sorted(Comparator.comparing(MatchedDriver::score).reversed())
                .limit(10)
                .toList();

        return new MatchResult(request.rideId(), rankedDrivers, true, "Found " + rankedDrivers.size() + " drivers");
    }

    public void assignBestDriver(String rideId, Long driverId) {
        kafkaTemplate.send("driver-assignments", rideId,
                new DriverAssignmentEvent(rideId, driverId, System.currentTimeMillis()));
    }

    private MatchedDriver scoreDriver(DriverLocation driver, Double pickupLat, Double pickupLng) {
        double distance = calculateDistance(
                pickupLat, pickupLng,
                driver.latitude(), driver.longitude()
        );

        int eta = (int) Math.ceil((distance / AVERAGE_SPEED_KMH) * 60);

        // Score calculation:
        // - Distance score (closer is better): max 40 points
        // - Rating score: max 30 points
        // - Experience score (total rides): max 30 points
        double distanceScore = Math.max(0, 40 - (distance * 8)); // 5km = 0 points
        double ratingScore = (driver.rating() / 5.0) * 30;
        double experienceScore = Math.min(30, driver.totalRides() * 0.3);

        double totalScore = distanceScore + ratingScore + experienceScore;

        return new MatchedDriver(
                driver.driverId(),
                Math.round(distance * 100.0) / 100.0,
                eta,
                driver.rating(),
                Math.round(totalScore * 10.0) / 10.0
        );
    }

    private double calculateDistance(double lat1, double lon1, double lat2, double lon2) {
        double earthRadius = 6371.0;

        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);

        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                   Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2)) *
                   Math.sin(dLon / 2) * Math.sin(dLon / 2);

        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        return earthRadius * c;
    }

    public record DriverAssignmentEvent(String rideId, Long driverId, long timestamp) {}
}

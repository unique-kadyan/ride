package com.ride.enjoy.tracking.service;

import org.springframework.stereotype.Service;

@Service
public class EtaCalculationService {

    private static final double EARTH_RADIUS_KM = 6371.0;
    private static final double AVERAGE_SPEED_KMH = 30.0; // Average city speed

    /**
     * Calculate estimated time of arrival in seconds
     */
    public Integer calculateEta(Double fromLat, Double fromLon, Double toLat, Double toLon) {
        if (fromLat == null || fromLon == null || toLat == null || toLon == null) {
            return null;
        }

        double distance = calculateDistance(fromLat, fromLon, toLat, toLon);

        // Calculate time based on average speed
        // Add 20% buffer for traffic and stops
        double timeHours = (distance / AVERAGE_SPEED_KMH) * 1.2;
        int timeSeconds = (int) (timeHours * 3600);

        // Minimum 1 minute
        return Math.max(60, timeSeconds);
    }

    /**
     * Calculate distance between two points using Haversine formula
     * @return distance in kilometers
     */
    public double calculateDistance(Double lat1, Double lon1, Double lat2, Double lon2) {
        double lat1Rad = Math.toRadians(lat1);
        double lat2Rad = Math.toRadians(lat2);
        double deltaLat = Math.toRadians(lat2 - lat1);
        double deltaLon = Math.toRadians(lon2 - lon1);

        double a = Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
                   Math.cos(lat1Rad) * Math.cos(lat2Rad) *
                   Math.sin(deltaLon / 2) * Math.sin(deltaLon / 2);

        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        return EARTH_RADIUS_KM * c;
    }

    /**
     * Calculate bearing between two points
     * @return bearing in degrees (0-360)
     */
    public double calculateBearing(Double lat1, Double lon1, Double lat2, Double lon2) {
        double lat1Rad = Math.toRadians(lat1);
        double lat2Rad = Math.toRadians(lat2);
        double deltaLon = Math.toRadians(lon2 - lon1);

        double y = Math.sin(deltaLon) * Math.cos(lat2Rad);
        double x = Math.cos(lat1Rad) * Math.sin(lat2Rad) -
                   Math.sin(lat1Rad) * Math.cos(lat2Rad) * Math.cos(deltaLon);

        double bearing = Math.toDegrees(Math.atan2(y, x));
        return (bearing + 360) % 360;
    }
}

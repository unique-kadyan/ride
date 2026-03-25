package com.ride.enjoy.common.security;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.Map;

/**
 * Service to validate GPS location against IP-based geolocation
 * to detect GPS spoofing attempts
 * 
 */

@Service
public class LocationValidationService {

    private static final Logger log = LoggerFactory.getLogger(LocationValidationService.class);

    // Maximum allowed distance between GPS and IP location (in km)
    private static final double MAX_ALLOWED_DISCREPANCY_KM = 50.0;

    // For mobile networks, allow higher discrepancy due to cell tower routing
    private static final double MAX_MOBILE_DISCREPANCY_KM = 100.0;

    private final WebClient webClient;

    public LocationValidationService(WebClient.Builder webClientBuilder) {
        this.webClient = webClientBuilder.build();
    }

    /**
     * Validate GPS coordinates against IP-based location
     */
    public LocationValidationResult validateLocation(
            String ipAddress,
            double gpsLat,
            double gpsLng,
            String networkType // WIFI, MOBILE, UNKNOWN
    ) {
        try {
            // Skip validation for localhost/private IPs (development)
            if (isPrivateOrLocalIp(ipAddress)) {
                log.debug("Skipping IP validation for private/local IP: {}", ipAddress);
                return new LocationValidationResult(true, 0, "Private IP - validation skipped", null);
            }

            // Get location from IP
            IpLocationData ipLocation = getLocationFromIp(ipAddress);

            if (ipLocation == null) {
                log.warn("Could not determine IP location for: {}", ipAddress);
                return new LocationValidationResult(true, 0, "IP location unavailable", null);
            }

            // Calculate distance between GPS and IP location
            double discrepancy = calculateDistance(
                    gpsLat, gpsLng,
                    ipLocation.latitude, ipLocation.longitude
            );

            // Determine threshold based on network type
            double threshold = "MOBILE".equalsIgnoreCase(networkType)
                    ? MAX_MOBILE_DISCREPANCY_KM
                    : MAX_ALLOWED_DISCREPANCY_KM;

            boolean isValid = discrepancy <= threshold;

            if (!isValid) {
                log.warn("GPS spoofing suspected! IP: {}, GPS: [{}, {}], IP Location: [{}, {}], Discrepancy: {} km",
                        ipAddress, gpsLat, gpsLng, ipLocation.latitude, ipLocation.longitude, discrepancy);
            }

            return new LocationValidationResult(
                    isValid,
                    discrepancy,
                    isValid ? "Location validated" : "GPS location mismatch with IP location",
                    ipLocation
            );

        } catch (Exception e) {
            log.error("Error validating location: {}", e.getMessage());
            // On error, allow the request but flag for review
            return new LocationValidationResult(true, -1, "Validation error: " + e.getMessage(), null);
        }
    }

    /**
     * Get approximate location from IP address using free IP geolocation service
     */
    private IpLocationData getLocationFromIp(String ipAddress) {
        try {
            // Using ip-api.com (free tier: 45 requests/minute)
            String url = "http://ip-api.com/json/" + ipAddress + "?fields=status,lat,lon,city,region,country,isp,mobile";

            @SuppressWarnings("unchecked")
            Map<String, Object> response = webClient.get()
                    .uri(url)
                    .retrieve()
                    .bodyToMono(Map.class)
                    .block();

            if (response != null && "success".equals(response.get("status"))) {
                IpLocationData data = new IpLocationData();
                data.latitude = ((Number) response.get("lat")).doubleValue();
                data.longitude = ((Number) response.get("lon")).doubleValue();
                data.city = (String) response.get("city");
                data.region = (String) response.get("region");
                data.country = (String) response.get("country");
                data.isp = (String) response.get("isp");
                data.isMobile = Boolean.TRUE.equals(response.get("mobile"));
                return data;
            }
        } catch (Exception e) {
            log.error("Failed to get IP location: {}", e.getMessage());
        }
        return null;
    }

    /**
     * Calculate distance between two coordinates using Haversine formula
     */
    private double calculateDistance(double lat1, double lon1, double lat2, double lon2) {
        final double R = 6371; // Earth's radius in km

        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);

        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2)) *
                        Math.sin(dLon / 2) * Math.sin(dLon / 2);

        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        return R * c;
    }

    /**
     * Check if IP is private or localhost
     */
    private boolean isPrivateOrLocalIp(String ip) {
        if (ip == null) return true;

        return ip.equals("127.0.0.1") ||
                ip.equals("0:0:0:0:0:0:0:1") ||
                ip.equals("::1") ||
                ip.startsWith("10.") ||
                ip.startsWith("172.16.") ||
                ip.startsWith("172.17.") ||
                ip.startsWith("172.18.") ||
                ip.startsWith("172.19.") ||
                ip.startsWith("172.20.") ||
                ip.startsWith("172.21.") ||
                ip.startsWith("172.22.") ||
                ip.startsWith("172.23.") ||
                ip.startsWith("172.24.") ||
                ip.startsWith("172.25.") ||
                ip.startsWith("172.26.") ||
                ip.startsWith("172.27.") ||
                ip.startsWith("172.28.") ||
                ip.startsWith("172.29.") ||
                ip.startsWith("172.30.") ||
                ip.startsWith("172.31.") ||
                ip.startsWith("192.168.");
    }

    /**
     * Result of location validation
     */
    public record LocationValidationResult(
            boolean isValid,
            double discrepancyKm,
            String message,
            IpLocationData ipLocation
    ) {}

    /**
     * IP-based location data
     */
    public static class IpLocationData {
        public double latitude;
        public double longitude;
        public String city;
        public String region;
        public String country;
        public String isp;
        public boolean isMobile;
    }
}

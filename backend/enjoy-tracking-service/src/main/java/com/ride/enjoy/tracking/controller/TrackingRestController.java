package com.ride.enjoy.tracking.controller;

import com.ride.enjoy.tracking.dto.DriverLocationDTO;
import com.ride.enjoy.tracking.dto.RideTrackingDTO;
import com.ride.enjoy.tracking.service.DriverLocationService;
import com.ride.enjoy.tracking.service.RideTrackingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/tracking")
public class TrackingRestController {

    private final DriverLocationService driverLocationService;
    private final RideTrackingService rideTrackingService;

    public TrackingRestController(
            DriverLocationService driverLocationService,
            RideTrackingService rideTrackingService) {
        this.driverLocationService = driverLocationService;
        this.rideTrackingService = rideTrackingService;
    }

    /**
     * Get current driver location
     */
    @GetMapping("/driver/{driverId}/location")
    public ResponseEntity<DriverLocationDTO> getDriverLocation(@PathVariable UUID driverId) {
        return driverLocationService.getDriverLocation(driverId)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    /**
     * Get driver location history
     */
    @GetMapping("/driver/{driverId}/history")
    public ResponseEntity<List<DriverLocationDTO>> getLocationHistory(
            @PathVariable UUID driverId,
            @RequestParam(defaultValue = "60") int minutes) {
        List<DriverLocationDTO> history =
            driverLocationService.getLocationHistory(driverId, Duration.ofMinutes(minutes));
        return ResponseEntity.ok(history);
    }

    /**
     * Get current ride tracking info
     */
    @GetMapping("/ride/{rideId}")
    public ResponseEntity<RideTrackingDTO> getRideTracking(@PathVariable UUID rideId) {
        return rideTrackingService.getRideTracking(rideId)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    /**
     * Get ride trajectory (path taken)
     */
    @GetMapping("/ride/{rideId}/trajectory")
    public ResponseEntity<List<DriverLocationDTO>> getRideTrajectory(@PathVariable UUID rideId) {
        List<DriverLocationDTO> trajectory = driverLocationService.getRideTrajectory(rideId);
        return ResponseEntity.ok(trajectory);
    }

    /**
     * Get ride status
     */
    @GetMapping("/ride/{rideId}/status")
    public ResponseEntity<RideStatusResponse> getRideStatus(@PathVariable UUID rideId) {
        return rideTrackingService.getRideStatus(rideId)
            .map(status -> ResponseEntity.ok(new RideStatusResponse(rideId, status)))
            .orElse(ResponseEntity.notFound().build());
    }

    public record RideStatusResponse(UUID rideId, String status) {}
}

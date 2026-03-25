package com.ride.enjoy.booking.controller;

import com.ride.enjoy.booking.dto.*;
import com.ride.enjoy.booking.service.MultiStopService;
import com.ride.enjoy.booking.service.RideService;
import com.ride.enjoy.booking.service.SchedulingService;
import com.ride.enjoy.common.enums.RideStatus;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/rides")
public class RideController {

    private final RideService rideService;
    private final SchedulingService schedulingService;
    private final MultiStopService multiStopService;

    public RideController(RideService rideService, SchedulingService schedulingService,
                         MultiStopService multiStopService) {
        this.rideService = rideService;
        this.schedulingService = schedulingService;
        this.multiStopService = multiStopService;
    }

    @PostMapping
    public ResponseEntity<RideResponse> createRide(@Valid @RequestBody RideRequest request) {
        return ResponseEntity.ok(rideService.createRide(request));
    }

    @GetMapping("/{rideId}")
    public ResponseEntity<RideResponse> getRide(@PathVariable Long rideId) {
        return ResponseEntity.ok(rideService.getRide(rideId));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<RideResponse>> getUserRides(@PathVariable Long userId) {
        return ResponseEntity.ok(rideService.getUserRides(userId));
    }

    @GetMapping("/driver/{driverId}")
    public ResponseEntity<List<RideResponse>> getDriverRides(@PathVariable Long driverId) {
        return ResponseEntity.ok(rideService.getDriverRides(driverId));
    }

    @PostMapping("/{rideId}/assign")
    public ResponseEntity<RideResponse> assignDriver(
            @PathVariable Long rideId,
            @RequestParam Long driverId) {
        return ResponseEntity.ok(rideService.assignDriver(rideId, driverId));
    }

    @PatchMapping("/{rideId}/status")
    public ResponseEntity<RideResponse> updateStatus(
            @PathVariable Long rideId,
            @RequestParam RideStatus status) {
        return ResponseEntity.ok(rideService.updateStatus(rideId, status));
    }

    @PostMapping("/{rideId}/cancel")
    public ResponseEntity<RideResponse> cancelRide(
            @PathVariable Long rideId,
            @RequestParam(required = false) String reason,
            @RequestParam(defaultValue = "true") boolean byUser) {
        return ResponseEntity.ok(rideService.cancelRide(rideId, reason, byUser));
    }

    @PostMapping("/{rideId}/complete")
    public ResponseEntity<RideResponse> completeRide(
            @PathVariable Long rideId,
            @RequestParam BigDecimal actualFare) {
        return ResponseEntity.ok(rideService.completeRide(rideId, actualFare));
    }

    @PostMapping("/{rideId}/rate-driver")
    public ResponseEntity<Void> rateDriver(
            @PathVariable Long rideId,
            @Valid @RequestBody RatingRequest request) {
        rideService.rateDriver(rideId, request);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{rideId}/rate-user")
    public ResponseEntity<Void> rateUser(
            @PathVariable Long rideId,
            @Valid @RequestBody RatingRequest request) {
        rideService.rateUser(rideId, request);
        return ResponseEntity.ok().build();
    }

    // Scheduled Ride Endpoints

    @PostMapping("/schedule")
    public ResponseEntity<RideResponse> scheduleRide(@Valid @RequestBody ScheduledRideRequest request) {
        return ResponseEntity.ok(schedulingService.scheduleRide(request));
    }

    @PatchMapping("/{rideId}/reschedule")
    public ResponseEntity<RideResponse> rescheduleRide(
            @PathVariable Long rideId,
            @RequestParam LocalDateTime newPickupTime) {
        return ResponseEntity.ok(schedulingService.rescheduleRide(rideId, newPickupTime));
    }

    @DeleteMapping("/{rideId}/scheduled")
    public ResponseEntity<Void> cancelScheduledRide(
            @PathVariable Long rideId,
            @RequestParam(required = false) String reason) {
        schedulingService.cancelScheduledRide(rideId, reason);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/user/{userId}/scheduled")
    public ResponseEntity<List<RideResponse>> getUserScheduledRides(@PathVariable Long userId) {
        return ResponseEntity.ok(schedulingService.getUserScheduledRides(userId));
    }

    @GetMapping("/scheduled/upcoming")
    public ResponseEntity<List<RideResponse>> getUpcomingScheduledRides(
            @RequestParam(defaultValue = "24") int hoursAhead) {
        return ResponseEntity.ok(schedulingService.getUpcomingScheduledRides(hoursAhead));
    }

    // Multi-stop Ride Endpoints

    @PostMapping("/multi-stop")
    public ResponseEntity<RideResponse> createMultiStopRide(@Valid @RequestBody MultiStopRideRequest request) {
        return ResponseEntity.ok(multiStopService.createMultiStopRide(request));
    }

    @PostMapping("/{rideId}/stops")
    public ResponseEntity<RideStopResponse> addStop(
            @PathVariable Long rideId,
            @Valid @RequestBody RideStopRequest request) {
        return ResponseEntity.ok(multiStopService.addStop(rideId, request));
    }

    @DeleteMapping("/{rideId}/stops/{stopId}")
    public ResponseEntity<Void> removeStop(
            @PathVariable Long rideId,
            @PathVariable Long stopId) {
        multiStopService.removeStop(rideId, stopId);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{rideId}/stops/reorder")
    public ResponseEntity<List<RideStopResponse>> reorderStops(
            @PathVariable Long rideId,
            @Valid @RequestBody ReorderStopsRequest request) {
        return ResponseEntity.ok(multiStopService.reorderStops(rideId, request));
    }

    @GetMapping("/{rideId}/stops")
    public ResponseEntity<List<RideStopResponse>> getStops(@PathVariable Long rideId) {
        return ResponseEntity.ok(multiStopService.getStops(rideId));
    }

    @PatchMapping("/{rideId}/stops/{stopId}/arrived")
    public ResponseEntity<RideStopResponse> markStopArrived(
            @PathVariable Long rideId,
            @PathVariable Long stopId) {
        return ResponseEntity.ok(multiStopService.markStopArrived(rideId, stopId));
    }

    @PatchMapping("/{rideId}/stops/{stopId}/completed")
    public ResponseEntity<RideStopResponse> markStopCompleted(
            @PathVariable Long rideId,
            @PathVariable Long stopId) {
        return ResponseEntity.ok(multiStopService.markStopCompleted(rideId, stopId));
    }

    @GetMapping("/{rideId}/fare/calculate")
    public ResponseEntity<BigDecimal> calculateMultiStopFare(@PathVariable Long rideId) {
        return ResponseEntity.ok(multiStopService.calculateMultiStopFare(rideId));
    }
}

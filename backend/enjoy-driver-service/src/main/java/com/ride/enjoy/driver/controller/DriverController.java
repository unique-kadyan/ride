package com.ride.enjoy.driver.controller;

import com.ride.enjoy.common.enums.AvailabilityStatus;
import com.ride.enjoy.common.enums.KycStatus;
import com.ride.enjoy.driver.dto.*;
import com.ride.enjoy.driver.service.DriverService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/drivers")
public class DriverController {

    private final DriverService driverService;

    public DriverController(DriverService driverService) {
        this.driverService = driverService;
    }

    @GetMapping("/{driverId}")
    public ResponseEntity<DriverProfileResponse> getProfile(@PathVariable Long driverId) {
        return ResponseEntity.ok(driverService.getProfile(driverId));
    }

    @GetMapping("/phone/{phone}")
    public ResponseEntity<DriverProfileResponse> getProfileByPhone(@PathVariable String phone) {
        return ResponseEntity.ok(driverService.getProfileByPhone(phone));
    }

    @PutMapping("/phone/{phone}")
    public ResponseEntity<DriverProfileResponse> updateProfile(
            @PathVariable String phone,
            @Valid @RequestBody DriverProfileRequest request) {
        return ResponseEntity.ok(driverService.createOrUpdateProfile(phone, request));
    }

    @PatchMapping("/{driverId}/kyc")
    public ResponseEntity<DriverProfileResponse> updateKycStatus(
            @PathVariable Long driverId,
            @RequestParam KycStatus status) {
        return ResponseEntity.ok(driverService.updateKycStatus(driverId, status));
    }

    @PatchMapping("/{driverId}/availability")
    public ResponseEntity<DriverProfileResponse> updateAvailability(
            @PathVariable Long driverId,
            @RequestParam AvailabilityStatus status) {
        return ResponseEntity.ok(driverService.updateAvailability(driverId, status));
    }

    @PostMapping("/{driverId}/location")
    public ResponseEntity<Void> updateLocation(
            @PathVariable Long driverId,
            @Valid @RequestBody LocationUpdateRequest request) {
        driverService.updateLocation(driverId, request);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/nearby")
    public ResponseEntity<List<DriverProfileResponse>> findNearbyDrivers(
            @RequestParam Double lat,
            @RequestParam Double lng,
            @RequestParam(defaultValue = "5.0") Double radiusKm) {
        return ResponseEntity.ok(driverService.findNearbyDrivers(lat, lng, radiusKm));
    }

    @PostMapping("/{driverId}/rating")
    public ResponseEntity<Void> updateRating(
            @PathVariable Long driverId,
            @RequestParam Double rating) {
        driverService.updateRating(driverId, rating);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/{driverId}/vehicles")
    public ResponseEntity<List<VehicleResponse>> getVehicles(@PathVariable Long driverId) {
        return ResponseEntity.ok(driverService.getVehicles(driverId));
    }

    @PostMapping("/{driverId}/vehicles")
    public ResponseEntity<VehicleResponse> addVehicle(
            @PathVariable Long driverId,
            @Valid @RequestBody VehicleRequest request) {
        return ResponseEntity.ok(driverService.addVehicle(driverId, request));
    }
}

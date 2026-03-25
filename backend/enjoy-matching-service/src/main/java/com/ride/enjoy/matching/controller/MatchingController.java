package com.ride.enjoy.matching.controller;

import com.ride.enjoy.matching.dto.*;
import com.ride.enjoy.matching.service.DriverLocationService;
import com.ride.enjoy.matching.service.MatchingService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/matching")
public class MatchingController {

    private final MatchingService matchingService;
    private final DriverLocationService locationService;

    public MatchingController(MatchingService matchingService,
                              DriverLocationService locationService) {
        this.matchingService = matchingService;
        this.locationService = locationService;
    }

    @PostMapping("/find")
    public ResponseEntity<MatchResult> findDrivers(@Valid @RequestBody MatchRequest request) {
        return ResponseEntity.ok(matchingService.findMatchingDrivers(request));
    }

    @GetMapping("/nearby")
    public ResponseEntity<List<DriverLocation>> getNearbyDrivers(
            @RequestParam Double lat,
            @RequestParam Double lng,
            @RequestParam(defaultValue = "5.0") Double radiusKm,
            @RequestParam(required = false) String vehicleType) {
        return ResponseEntity.ok(locationService.findNearbyDrivers(lat, lng, radiusKm, vehicleType));
    }

    @PostMapping("/assign")
    public ResponseEntity<Void> assignDriver(
            @RequestParam String rideId,
            @RequestParam Long driverId) {
        matchingService.assignBestDriver(rideId, driverId);
        return ResponseEntity.ok().build();
    }
}

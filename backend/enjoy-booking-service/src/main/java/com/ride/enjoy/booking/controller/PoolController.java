package com.ride.enjoy.booking.controller;

import com.ride.enjoy.booking.dto.*;
import com.ride.enjoy.booking.service.PoolingService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/rides/pool")
public class PoolController {

    private final PoolingService poolingService;

    public PoolController(PoolingService poolingService) {
        this.poolingService = poolingService;
    }

    /**
     * Search for available pool rides matching the user's route.
     * Returns available pools with estimated fares and savings.
     */
    @PostMapping("/search")
    public ResponseEntity<PoolSearchResponse> searchPools(@Valid @RequestBody PoolSearchRequest request) {
        return ResponseEntity.ok(poolingService.findMatchingPools(request));
    }

    /**
     * Create a new pool ride.
     * Creates a new pool with the user as the first passenger.
     */
    @PostMapping("/create")
    public ResponseEntity<PoolRideResponse> createPoolRide(@Valid @RequestBody PoolCreateRequest request) {
        return ResponseEntity.ok(poolingService.createPoolRide(request));
    }

    /**
     * Join an existing pool ride.
     * Adds the user to an existing pool if compatible.
     */
    @PostMapping("/{poolId}/join")
    public ResponseEntity<PoolRideResponse> joinPool(
            @PathVariable Long poolId,
            @Valid @RequestBody PoolJoinRequest request) {
        return ResponseEntity.ok(poolingService.joinPool(poolId, request));
    }

    /**
     * Get pool ride details.
     * Returns full pool details with co-passengers (masked for privacy).
     */
    @GetMapping("/{poolId}")
    public ResponseEntity<PoolRideResponse> getPoolRide(
            @PathVariable Long poolId,
            @RequestParam Long userId) {
        return ResponseEntity.ok(poolingService.getPoolRide(poolId, userId));
    }

    /**
     * Get fare estimate for pool ride.
     * Returns estimated fare with discount for sharing.
     */
    @PostMapping("/estimate")
    public ResponseEntity<PoolSearchResponse> getPoolEstimate(@Valid @RequestBody PoolSearchRequest request) {
        return ResponseEntity.ok(poolingService.findMatchingPools(request));
    }
}

package com.ride.enjoy.booking.controller;

import com.ride.enjoy.booking.dto.*;
import com.ride.enjoy.booking.entity.RentalBooking.RentalStatus;
import com.ride.enjoy.booking.service.RentalService;
import com.ride.enjoy.common.enums.VehicleType;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/rentals")
public class RentalController {

    private final RentalService rentalService;

    public RentalController(RentalService rentalService) {
        this.rentalService = rentalService;
    }

    // Package Endpoints

    @GetMapping("/packages")
    public ResponseEntity<List<RentalPackageResponse>> getAvailablePackages(
            @RequestParam(required = false) VehicleType vehicleType) {
        if (vehicleType != null) {
            return ResponseEntity.ok(rentalService.getPackagesByVehicleType(vehicleType));
        }
        return ResponseEntity.ok(rentalService.getAvailablePackages());
    }

    @GetMapping("/packages/{packageId}")
    public ResponseEntity<RentalPackageResponse> getPackage(@PathVariable Long packageId) {
        return ResponseEntity.ok(rentalService.getPackage(packageId));
    }

    // Booking Endpoints

    @PostMapping("/book")
    public ResponseEntity<RentalBookingResponse> createRentalBooking(
            @Valid @RequestBody RentalBookingRequest request) {
        return ResponseEntity.ok(rentalService.createRentalBooking(request));
    }

    @GetMapping("/{bookingId}")
    public ResponseEntity<RentalBookingResponse> getRentalBooking(@PathVariable Long bookingId) {
        return ResponseEntity.ok(rentalService.getRentalBooking(bookingId));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<RentalBookingResponse>> getUserRentals(@PathVariable Long userId) {
        return ResponseEntity.ok(rentalService.getUserRentals(userId));
    }

    @GetMapping("/driver/{driverId}")
    public ResponseEntity<List<RentalBookingResponse>> getDriverRentals(@PathVariable Long driverId) {
        return ResponseEntity.ok(rentalService.getDriverRentals(driverId));
    }

    // Rental Management Endpoints

    @PostMapping("/{bookingId}/assign")
    public ResponseEntity<RentalBookingResponse> assignDriver(
            @PathVariable Long bookingId,
            @RequestParam Long driverId) {
        return ResponseEntity.ok(rentalService.assignDriver(bookingId, driverId));
    }

    @PatchMapping("/{bookingId}/status")
    public ResponseEntity<RentalBookingResponse> updateStatus(
            @PathVariable Long bookingId,
            @RequestParam RentalStatus status) {
        return ResponseEntity.ok(rentalService.updateStatus(bookingId, status));
    }

    @PostMapping("/{bookingId}/extend")
    public ResponseEntity<RentalBookingResponse> extendRental(
            @PathVariable Long bookingId,
            @Valid @RequestBody RentalExtensionRequest request) {
        return ResponseEntity.ok(rentalService.extendRental(bookingId, request));
    }

    @PostMapping("/{bookingId}/end")
    public ResponseEntity<RentalBookingResponse> endRental(
            @PathVariable Long bookingId,
            @Valid @RequestBody EndRentalRequest request) {
        return ResponseEntity.ok(rentalService.endRental(bookingId, request));
    }

    @PostMapping("/{bookingId}/cancel")
    public ResponseEntity<RentalBookingResponse> cancelRental(
            @PathVariable Long bookingId,
            @RequestParam(required = false) String reason,
            @RequestParam(defaultValue = "true") boolean byUser) {
        return ResponseEntity.ok(rentalService.cancelRental(bookingId, reason, byUser));
    }

    // Fare Calculation

    @GetMapping("/{bookingId}/fare")
    public ResponseEntity<RentalFareBreakdown> calculateFare(@PathVariable Long bookingId) {
        return ResponseEntity.ok(rentalService.calculateRentalFare(bookingId));
    }

    // Rating Endpoints

    @PostMapping("/{bookingId}/rate-driver")
    public ResponseEntity<Void> rateDriver(
            @PathVariable Long bookingId,
            @Valid @RequestBody RatingRequest request) {
        rentalService.rateDriver(bookingId, request);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{bookingId}/rate-user")
    public ResponseEntity<Void> rateUser(
            @PathVariable Long bookingId,
            @Valid @RequestBody RatingRequest request) {
        rentalService.rateUser(bookingId, request);
        return ResponseEntity.ok().build();
    }

    // Admin Endpoints

    @GetMapping("/active")
    public ResponseEntity<List<RentalBookingResponse>> getActiveRentals() {
        return ResponseEntity.ok(rentalService.getActiveRentals());
    }

    @GetMapping("/statistics")
    public ResponseEntity<RentalService.RentalStatistics> getStatistics(
            @RequestParam LocalDateTime start,
            @RequestParam LocalDateTime end) {
        return ResponseEntity.ok(rentalService.getRentalStatistics(start, end));
    }
}

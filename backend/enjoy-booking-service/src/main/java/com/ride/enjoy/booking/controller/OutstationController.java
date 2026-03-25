package com.ride.enjoy.booking.controller;

import com.ride.enjoy.booking.dto.*;
import com.ride.enjoy.booking.entity.OutstationRoute;
import com.ride.enjoy.booking.enums.OutstationBookingStatus;
import com.ride.enjoy.booking.service.OutstationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/outstation")
public class OutstationController {

    private final OutstationService outstationService;

    public OutstationController(OutstationService outstationService) {
        this.outstationService = outstationService;
    }

    // Route Endpoints

    @GetMapping("/routes")
    public ResponseEntity<List<OutstationRouteResponse>> getRoutes(
            @RequestParam(required = false) String query) {
        return ResponseEntity.ok(outstationService.searchOutstationRoutes(query));
    }

    @GetMapping("/routes/popular")
    public ResponseEntity<List<OutstationRouteResponse>> getPopularRoutes() {
        return ResponseEntity.ok(outstationService.getPopularRoutes());
    }

    @GetMapping("/routes/from/{city}")
    public ResponseEntity<List<OutstationRouteResponse>> getRoutesFromCity(@PathVariable String city) {
        return ResponseEntity.ok(outstationService.getRoutesFromCity(city));
    }

    @GetMapping("/routes/{routeId}")
    public ResponseEntity<OutstationRouteResponse> getRoute(@PathVariable Long routeId) {
        return ResponseEntity.ok(outstationService.getRoute(routeId));
    }

    // Fare Estimation

    @PostMapping("/fare-estimate")
    public ResponseEntity<OutstationFareEstimateResponse> getFareEstimate(
            @Valid @RequestBody OutstationFareEstimateRequest request) {
        return ResponseEntity.ok(outstationService.calculateOutstationFare(request));
    }

    // Booking Endpoints

    @PostMapping("/book")
    public ResponseEntity<OutstationBookingResponse> createBooking(
            @Valid @RequestBody OutstationBookingRequest request) {
        return ResponseEntity.ok(outstationService.createOutstationBooking(request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<OutstationBookingResponse> getBooking(@PathVariable Long id) {
        return ResponseEntity.ok(outstationService.getBooking(id));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<OutstationBookingResponse>> getUserBookings(@PathVariable Long userId) {
        return ResponseEntity.ok(outstationService.getUserBookings(userId));
    }

    @GetMapping("/user/{userId}/active")
    public ResponseEntity<List<OutstationBookingResponse>> getActiveUserBookings(@PathVariable Long userId) {
        return ResponseEntity.ok(outstationService.getActiveUserBookings(userId));
    }

    @PostMapping("/{id}/confirm")
    public ResponseEntity<OutstationBookingResponse> confirmBooking(@PathVariable Long id) {
        return ResponseEntity.ok(outstationService.confirmBooking(id));
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<OutstationBookingResponse> cancelBooking(
            @PathVariable Long id,
            @RequestParam(required = false) String reason) {
        return ResponseEntity.ok(outstationService.cancelBooking(id, reason));
    }

    @PostMapping("/{id}/rate")
    public ResponseEntity<Void> rateBooking(
            @PathVariable Long id,
            @Valid @RequestBody RatingRequest request) {
        outstationService.rateBooking(id, request.rating(), request.feedback());
        return ResponseEntity.ok().build();
    }

    // Driver Assignment (Admin/System)

    @PostMapping("/{id}/assign-driver")
    public ResponseEntity<OutstationBookingResponse> assignDriver(
            @PathVariable Long id,
            @RequestParam Long driverId,
            @RequestParam String driverName,
            @RequestParam String driverPhone,
            @RequestParam String vehicleNumber,
            @RequestParam(required = false) String vehicleModel) {
        return ResponseEntity.ok(outstationService.assignOutstationDriver(
                id, driverId, driverName, driverPhone, vehicleNumber, vehicleModel));
    }

    @PostMapping("/{id}/start")
    public ResponseEntity<OutstationBookingResponse> startTrip(@PathVariable Long id) {
        return ResponseEntity.ok(outstationService.startTrip(id));
    }

    @PostMapping("/{id}/complete")
    public ResponseEntity<OutstationBookingResponse> completeTrip(
            @PathVariable Long id,
            @RequestParam BigDecimal actualFare,
            @RequestParam(required = false) BigDecimal tollCharges,
            @RequestParam(required = false) BigDecimal parkingCharges) {
        return ResponseEntity.ok(outstationService.completeTrip(id, actualFare, tollCharges, parkingCharges));
    }

    // Admin Endpoints

    @GetMapping("/admin/all")
    public ResponseEntity<List<OutstationBookingResponse>> getAllBookings() {
        return ResponseEntity.ok(outstationService.getAllBookings());
    }

    @GetMapping("/admin/status/{status}")
    public ResponseEntity<List<OutstationBookingResponse>> getBookingsByStatus(
            @PathVariable OutstationBookingStatus status) {
        return ResponseEntity.ok(outstationService.getBookingsByStatus(status));
    }

    @GetMapping("/admin/pending-assignment")
    public ResponseEntity<List<OutstationBookingResponse>> getPendingBookingsForAssignment() {
        return ResponseEntity.ok(outstationService.getPendingBookingsForAssignment());
    }

    @GetMapping("/admin/upcoming")
    public ResponseEntity<List<OutstationBookingResponse>> getUpcomingBookings(
            @RequestParam(defaultValue = "7") int daysAhead) {
        return ResponseEntity.ok(outstationService.getUpcomingBookings(daysAhead));
    }

    // Route Management (Admin)

    @PostMapping("/admin/routes")
    public ResponseEntity<OutstationRouteResponse> createRoute(@Valid @RequestBody OutstationRoute route) {
        return ResponseEntity.ok(outstationService.createRoute(route));
    }

    @PutMapping("/admin/routes/{routeId}")
    public ResponseEntity<OutstationRouteResponse> updateRoute(
            @PathVariable Long routeId,
            @Valid @RequestBody OutstationRoute route) {
        return ResponseEntity.ok(outstationService.updateRoute(routeId, route));
    }

    @DeleteMapping("/admin/routes/{routeId}")
    public ResponseEntity<Void> deleteRoute(@PathVariable Long routeId) {
        outstationService.deleteRoute(routeId);
        return ResponseEntity.ok().build();
    }
}

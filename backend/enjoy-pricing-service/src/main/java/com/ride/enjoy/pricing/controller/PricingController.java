package com.ride.enjoy.pricing.controller;

import com.ride.enjoy.pricing.dto.*;
import com.ride.enjoy.pricing.service.PricingService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/pricing")
public class PricingController {

    private final PricingService pricingService;

    public PricingController(PricingService pricingService) {
        this.pricingService = pricingService;
    }

    @PostMapping("/estimate")
    public ResponseEntity<FareEstimateResponse> calculateFare(@Valid @RequestBody FareEstimateRequest request) {
        return ResponseEntity.ok(pricingService.calculateFare(request));
    }

    @GetMapping("/estimate/all")
    public ResponseEntity<List<FareEstimateResponse>> getAllVehicleFares(
            @RequestParam Double pickupLat,
            @RequestParam Double pickupLng,
            @RequestParam Double dropLat,
            @RequestParam Double dropLng) {
        return ResponseEntity.ok(pricingService.getAllVehicleFares(pickupLat, pickupLng, dropLat, dropLng));
    }

    @PostMapping("/promo/validate")
    public ResponseEntity<PromoValidationResponse> validatePromo(@Valid @RequestBody PromoValidationRequest request) {
        return ResponseEntity.ok(pricingService.validatePromo(request));
    }

    @GetMapping("/surge")
    public ResponseEntity<BigDecimal> getSurgeMultiplier(
            @RequestParam Double lat,
            @RequestParam Double lng) {
        return ResponseEntity.ok(pricingService.getSurgeMultiplier(lat, lng));
    }
}

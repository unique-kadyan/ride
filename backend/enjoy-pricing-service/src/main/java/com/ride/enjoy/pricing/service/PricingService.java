package com.ride.enjoy.pricing.service;

import com.ride.enjoy.common.enums.VehicleType;
import com.ride.enjoy.pricing.dto.*;
import com.ride.enjoy.pricing.entity.PromoCode;
import com.ride.enjoy.pricing.entity.SurgeZone;
import com.ride.enjoy.pricing.entity.VehiclePricing;
import com.ride.enjoy.pricing.repository.PromoCodeRepository;
import com.ride.enjoy.pricing.repository.SurgeZoneRepository;
import com.ride.enjoy.pricing.repository.VehiclePricingRepository;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.concurrent.TimeUnit;

@Service
public class PricingService {

    private final VehiclePricingRepository pricingRepository;
    private final PromoCodeRepository promoCodeRepository;
    private final SurgeZoneRepository surgeZoneRepository;
    private final RedisTemplate<String, Object> redisTemplate;

    private static final double EARTH_RADIUS_KM = 6371.0;
    private static final int AVERAGE_SPEED_KMH = 25;

    public PricingService(VehiclePricingRepository pricingRepository,
                          PromoCodeRepository promoCodeRepository,
                          SurgeZoneRepository surgeZoneRepository,
                          RedisTemplate<String, Object> redisTemplate) {
        this.pricingRepository = pricingRepository;
        this.promoCodeRepository = promoCodeRepository;
        this.surgeZoneRepository = surgeZoneRepository;
        this.redisTemplate = redisTemplate;
    }

    public FareEstimateResponse calculateFare(FareEstimateRequest request) {
        VehiclePricing pricing = pricingRepository.findByVehicleTypeAndIsActiveTrue(request.vehicleType())
                .orElseThrow(() -> new RuntimeException("Pricing not found for: " + request.vehicleType()));

        double distanceKm = calculateDistance(
                request.pickupLatitude(), request.pickupLongitude(),
                request.dropLatitude(), request.dropLongitude()
        );

        int estimatedMinutes = (int) Math.ceil((distanceKm / AVERAGE_SPEED_KMH) * 60);

        BigDecimal surgeMultiplier = getSurgeMultiplier(request.pickupLatitude(), request.pickupLongitude());

        BigDecimal baseFare = pricing.getBaseFare();
        BigDecimal distanceFare = pricing.getPerKmRate().multiply(BigDecimal.valueOf(distanceKm));
        BigDecimal timeFare = pricing.getPerMinuteRate().multiply(BigDecimal.valueOf(estimatedMinutes));
        BigDecimal bookingFee = pricing.getBookingFee() != null ? pricing.getBookingFee() : BigDecimal.ZERO;

        BigDecimal subtotal = baseFare.add(distanceFare).add(timeFare).add(bookingFee);
        subtotal = subtotal.multiply(surgeMultiplier);

        if (pricing.getMinimumFare() != null && subtotal.compareTo(pricing.getMinimumFare()) < 0) {
            subtotal = pricing.getMinimumFare();
        }

        BigDecimal discount = BigDecimal.ZERO;
        String promoApplied = null;

        if (request.promoCode() != null && !request.promoCode().isBlank()) {
            PromoValidationResponse promoResult = validatePromo(
                    new PromoValidationRequest(request.promoCode(), 0L, subtotal));
            if (promoResult.valid()) {
                discount = promoResult.discountAmount();
                promoApplied = request.promoCode();
            }
        }

        BigDecimal totalFare = subtotal.subtract(discount).setScale(2, RoundingMode.HALF_UP);

        return new FareEstimateResponse(
                request.vehicleType(),
                baseFare,
                distanceFare.setScale(2, RoundingMode.HALF_UP),
                timeFare.setScale(2, RoundingMode.HALF_UP),
                bookingFee,
                surgeMultiplier,
                subtotal.setScale(2, RoundingMode.HALF_UP),
                discount,
                totalFare,
                Math.round(distanceKm * 100.0) / 100.0,
                estimatedMinutes,
                promoApplied
        );
    }

    public List<FareEstimateResponse> getAllVehicleFares(Double pickupLat, Double pickupLng,
                                                          Double dropLat, Double dropLng) {
        return pricingRepository.findByIsActiveTrue().stream()
                .map(pricing -> calculateFare(new FareEstimateRequest(
                        pickupLat, pickupLng, dropLat, dropLng, pricing.getVehicleType(), null)))
                .toList();
    }

    public PromoValidationResponse validatePromo(PromoValidationRequest request) {
        return promoCodeRepository.findByCodeAndIsActiveTrue(request.code().toUpperCase())
                .map(promo -> validatePromoCode(promo, request))
                .orElse(new PromoValidationResponse(false, request.code(), null, BigDecimal.ZERO, "Invalid promo code"));
    }

    private PromoValidationResponse validatePromoCode(PromoCode promo, PromoValidationRequest request) {
        LocalDateTime now = LocalDateTime.now();

        if (promo.getValidFrom() != null && now.isBefore(promo.getValidFrom())) {
            return new PromoValidationResponse(false, promo.getCode(), null, BigDecimal.ZERO, "Promo code not yet valid");
        }

        if (promo.getValidUntil() != null && now.isAfter(promo.getValidUntil())) {
            return new PromoValidationResponse(false, promo.getCode(), null, BigDecimal.ZERO, "Promo code expired");
        }

        if (promo.getMaxUsageCount() != null && promo.getCurrentUsageCount() >= promo.getMaxUsageCount()) {
            return new PromoValidationResponse(false, promo.getCode(), null, BigDecimal.ZERO, "Promo code usage limit reached");
        }

        if (promo.getMinOrderValue() != null && request.orderValue().compareTo(promo.getMinOrderValue()) < 0) {
            return new PromoValidationResponse(false, promo.getCode(), null, BigDecimal.ZERO,
                    "Minimum order value is " + promo.getMinOrderValue());
        }

        BigDecimal discount;
        if (promo.getDiscountType() == PromoCode.DiscountType.PERCENTAGE) {
            discount = request.orderValue().multiply(promo.getDiscountValue().divide(BigDecimal.valueOf(100)));
            if (promo.getMaxDiscount() != null && discount.compareTo(promo.getMaxDiscount()) > 0) {
                discount = promo.getMaxDiscount();
            }
        } else {
            discount = promo.getDiscountValue();
        }

        return new PromoValidationResponse(true, promo.getCode(), promo.getDescription(),
                discount.setScale(2, RoundingMode.HALF_UP), "Promo code applied successfully");
    }

    public BigDecimal getSurgeMultiplier(Double latitude, Double longitude) {
        String cacheKey = "surge:" + Math.round(latitude * 100) + ":" + Math.round(longitude * 100);

        Object cached = redisTemplate.opsForValue().get(cacheKey);
        if (cached != null) {
            return new BigDecimal(cached.toString());
        }

        List<SurgeZone> surgeZones = surgeZoneRepository.findActiveSurgeZonesAtLocation(
                latitude, longitude, LocalDateTime.now());

        BigDecimal multiplier = surgeZones.isEmpty() ? BigDecimal.ONE : surgeZones.get(0).getSurgeMultiplier();

        redisTemplate.opsForValue().set(cacheKey, multiplier.toString(), 5, TimeUnit.MINUTES);

        return multiplier;
    }

    private double calculateDistance(double lat1, double lon1, double lat2, double lon2) {
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);

        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                   Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2)) *
                   Math.sin(dLon / 2) * Math.sin(dLon / 2);

        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        return EARTH_RADIUS_KM * c * 1.3; // 1.3 factor for road distance approximation
    }
}

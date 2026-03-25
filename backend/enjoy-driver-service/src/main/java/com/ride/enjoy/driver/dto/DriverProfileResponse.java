package com.ride.enjoy.driver.dto;

import com.ride.enjoy.common.enums.AvailabilityStatus;
import com.ride.enjoy.common.enums.KycStatus;
import com.ride.enjoy.common.enums.SubscriptionType;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record DriverProfileResponse(
    Long id,
    String phone,
    String email,
    String name,
    String profileImageUrl,
    KycStatus kycStatus,
    SubscriptionType subscriptionType,
    AvailabilityStatus availabilityStatus,
    Double currentLatitude,
    Double currentLongitude,
    Double rating,
    Integer totalRides,
    BigDecimal totalEarnings,
    BigDecimal walletBalance,
    String licenseNumber,
    LocalDateTime licenseExpiry,
    LocalDateTime createdAt
) {}

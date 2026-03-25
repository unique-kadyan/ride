package com.ride.enjoy.common.dto;

import java.time.LocalDateTime;

public record DriverDTO(
    Long id,
    String name,
    String phone,
    String email,
    Double rating,
    String kycStatus,
    String subscriptionType,
    Boolean isAvailable,
    Double currentLat,
    Double currentLng,
    LocalDateTime createdAt
) {}

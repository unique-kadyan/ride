package com.ride.enjoy.booking.dto;

import java.time.LocalDateTime;

public record TripShareResponse(
    Long id,
    Long rideId,
    String shareToken,
    String shareUrl,
    String contactPhone,
    String contactName,
    LocalDateTime createdAt,
    LocalDateTime expiresAt,
    int viewCount,
    boolean active
) {}

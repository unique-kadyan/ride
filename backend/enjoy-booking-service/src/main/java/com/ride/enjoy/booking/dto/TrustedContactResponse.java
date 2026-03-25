package com.ride.enjoy.booking.dto;

import java.time.LocalDateTime;

public record TrustedContactResponse(
    Long id,
    Long userId,
    String name,
    String phone,
    String email,
    String relationship,
    boolean autoShareTrips,
    boolean notifyOnSOS,
    LocalDateTime createdAt
) {}

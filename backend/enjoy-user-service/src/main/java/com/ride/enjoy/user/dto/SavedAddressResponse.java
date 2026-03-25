package com.ride.enjoy.user.dto;

import java.time.LocalDateTime;

public record SavedAddressResponse(
    Long id,
    String label,
    String address,
    Double latitude,
    Double longitude,
    boolean isDefault,
    LocalDateTime createdAt
) {}

package com.ride.enjoy.booking.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record TrustedContactRequest(
    @NotNull Long userId,
    @NotBlank String name,
    @NotBlank String phone,
    String email,
    String relationship,
    boolean autoShareTrips,
    boolean notifyOnSOS
) {}

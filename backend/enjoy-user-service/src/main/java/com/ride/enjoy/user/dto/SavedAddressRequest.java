package com.ride.enjoy.user.dto;

import jakarta.validation.constraints.NotBlank;

public record SavedAddressRequest(
    @NotBlank String label,
    @NotBlank String address,
    Double latitude,
    Double longitude,
    boolean isDefault
) {}

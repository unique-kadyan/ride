package com.ride.enjoy.booking.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record RideStopRequest(
    @NotNull Double latitude,
    @NotNull Double longitude,
    @NotBlank String address,
    Integer estimatedWaitMinutes,
    String notes
) {}

package com.ride.enjoy.booking.dto;

import jakarta.validation.constraints.NotNull;

public record RentalExtensionRequest(
    Integer additionalHours,
    Integer additionalKms,
    String notes
) {
    public RentalExtensionRequest {
        if (additionalHours == null && additionalKms == null) {
            throw new IllegalArgumentException("Either additionalHours or additionalKms must be provided");
        }
    }
}

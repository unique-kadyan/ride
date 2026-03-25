package com.ride.enjoy.booking.dto;

import jakarta.validation.constraints.NotEmpty;

import java.util.List;

public record ReorderStopsRequest(
    @NotEmpty List<Long> stopIds
) {}

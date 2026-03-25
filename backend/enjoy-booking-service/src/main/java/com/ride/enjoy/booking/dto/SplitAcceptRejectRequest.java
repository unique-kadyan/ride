package com.ride.enjoy.booking.dto;

import jakarta.validation.constraints.NotNull;

public record SplitAcceptRejectRequest(
    @NotNull Long userId,
    String paymentToken
) {}

package com.ride.enjoy.user.dto;

import jakarta.validation.constraints.NotNull;

public record SubscribeRequest(
    @NotNull(message = "Plan ID is required")
    Long planId,

    Boolean autoRenew,

    String paymentId
) {}

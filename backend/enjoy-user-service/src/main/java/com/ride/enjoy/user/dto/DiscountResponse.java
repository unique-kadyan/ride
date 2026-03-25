package com.ride.enjoy.user.dto;

import java.math.BigDecimal;

public record DiscountResponse(
    boolean discountApplied,
    BigDecimal originalAmount,
    BigDecimal discountAmount,
    BigDecimal finalAmount,
    boolean freeRideUsed,
    String message
) {}

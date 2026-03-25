package com.ride.enjoy.pricing.dto;

import java.math.BigDecimal;

public record PromoValidationResponse(
    boolean valid,
    String code,
    String description,
    BigDecimal discountAmount,
    String message
) {}

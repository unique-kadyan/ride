package com.ride.enjoy.pricing.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record PromoValidationRequest(
    @NotBlank String code,
    @NotNull Long userId,
    @NotNull BigDecimal orderValue
) {}

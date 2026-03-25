package com.ride.enjoy.corporate.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

public record PaymentRequest(
    @NotNull(message = "Invoice ID is required")
    Long invoiceId,

    @Positive(message = "Amount must be positive")
    BigDecimal amount,

    @NotBlank(message = "Payment reference is required")
    String paymentReference,

    @NotBlank(message = "Payment method is required")
    String paymentMethod,

    String notes
) {}

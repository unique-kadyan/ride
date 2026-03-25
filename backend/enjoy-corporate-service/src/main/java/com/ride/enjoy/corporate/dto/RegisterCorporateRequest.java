package com.ride.enjoy.corporate.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;

import java.math.BigDecimal;

public record RegisterCorporateRequest(
    @NotBlank(message = "Company name is required")
    String companyName,

    String gstin,

    @NotBlank(message = "Billing email is required")
    @Email(message = "Invalid email format")
    String billingEmail,

    String billingAddress,

    @NotBlank(message = "Contact person name is required")
    String contactPerson,

    @NotBlank(message = "Contact phone is required")
    String contactPhone,

    @PositiveOrZero(message = "Credit limit must be non-negative")
    BigDecimal creditLimit
) {}

package com.ride.enjoy.booking.dto;

import jakarta.validation.constraints.NotBlank;
import java.math.BigDecimal;

public record AddParticipantRequest(
    Long userId,
    @NotBlank String phone,
    String name,
    BigDecimal customAmount
) {}

package com.ride.enjoy.booking.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record RentalExtensionResponse(
    Long id,
    Integer additionalHours,
    Integer additionalKms,
    BigDecimal amount,
    LocalDateTime requestedAt,
    LocalDateTime approvedAt,
    boolean approved,
    String notes
) {}

package com.ride.enjoy.driver.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record DriverReferralCodeResponse(
    Long id,
    Long driverId,
    String code,
    Integer usageCount,
    BigDecimal totalEarnings,
    Boolean isActive,
    String shareMessage,
    LocalDateTime createdAt
) {}

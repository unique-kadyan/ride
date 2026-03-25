package com.ride.enjoy.user.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ReferralCodeResponse(
    Long id,
    Long userId,
    String code,
    Integer usageCount,
    BigDecimal totalEarnings,
    Boolean isActive,
    String shareMessage,
    LocalDateTime createdAt
) {}

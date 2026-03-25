package com.ride.enjoy.driver.dto;

import com.ride.enjoy.driver.enums.PayoutStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PayoutResponse(
    Long id,
    BigDecimal amount,
    PayoutStatus status,
    String maskedAccountNumber,
    String bankName,
    String transactionId,
    Boolean isInstantPayout,
    BigDecimal instantPayoutFee,
    LocalDateTime scheduledAt,
    LocalDateTime processedAt,
    LocalDateTime completedAt,
    LocalDateTime createdAt,
    String failureReason
) {}

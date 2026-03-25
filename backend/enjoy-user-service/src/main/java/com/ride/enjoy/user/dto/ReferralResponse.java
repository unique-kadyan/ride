package com.ride.enjoy.user.dto;

import com.ride.enjoy.user.enums.ReferralStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ReferralResponse(
    Long id,
    Long referrerId,
    String referrerName,
    Long refereeId,
    String refereeName,
    String code,
    ReferralStatus status,
    BigDecimal referrerRewardAmount,
    BigDecimal refereeRewardAmount,
    LocalDateTime createdAt,
    LocalDateTime completedAt
) {}

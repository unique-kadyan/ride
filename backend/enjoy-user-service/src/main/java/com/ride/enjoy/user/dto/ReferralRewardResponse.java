package com.ride.enjoy.user.dto;

import com.ride.enjoy.user.enums.RewardStatus;
import com.ride.enjoy.user.enums.RewardType;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ReferralRewardResponse(
    Long id,
    Long userId,
    Long referralId,
    RewardType type,
    BigDecimal amount,
    RewardStatus status,
    String description,
    LocalDateTime createdAt,
    LocalDateTime creditedAt,
    LocalDateTime expiresAt
) {}

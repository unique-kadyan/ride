package com.ride.enjoy.user.dto;

import com.ride.enjoy.user.enums.DiscountType;

import java.time.LocalDateTime;

public record RedeemedRewardResponse(
    Long id,
    Long rewardId,
    String rewardName,
    String code,
    DiscountType discountType,
    Double discountValue,
    Double maxDiscountValue,
    LocalDateTime expiresAt,
    LocalDateTime usedAt,
    Boolean isValid,
    LocalDateTime createdAt
) {}

package com.ride.enjoy.user.dto;

import com.ride.enjoy.user.enums.DiscountType;
import com.ride.enjoy.user.enums.LoyaltyTier;

public record LoyaltyRewardResponse(
    Long id,
    String name,
    String description,
    Integer pointsCost,
    DiscountType discountType,
    Double discountValue,
    Double maxDiscountValue,
    Integer validDays,
    LoyaltyTier minimumTier,
    String imageUrl,
    String termsAndConditions,
    Boolean canRedeem
) {}

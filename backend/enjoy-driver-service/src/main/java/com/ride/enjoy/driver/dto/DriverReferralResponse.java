package com.ride.enjoy.driver.dto;

import com.ride.enjoy.driver.enums.DriverReferralStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record DriverReferralResponse(
    Long id,
    Long referrerId,
    String referrerName,
    Long refereeId,
    String refereeName,
    String code,
    DriverReferralStatus status,
    Integer refereeRidesCompleted,
    Integer ridesRequiredForReferrerReward,
    Integer ridesRequiredForRefereeBonus,
    BigDecimal referrerRewardAmount,
    BigDecimal refereeRewardAmount,
    Boolean referrerRewardCredited,
    Boolean refereeRewardCredited,
    LocalDateTime createdAt,
    LocalDateTime completedAt
) {}

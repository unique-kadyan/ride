package com.ride.enjoy.driver.dto;

import java.math.BigDecimal;

public record EarningsSummaryResponse(
    Long driverId,
    BigDecimal todayEarnings,
    BigDecimal weeklyEarnings,
    BigDecimal monthlyEarnings,
    BigDecimal totalEarnings,
    BigDecimal pendingPayout,
    BigDecimal walletBalance,
    Integer todayRides,
    Integer weeklyRides,
    Integer monthlyRides,
    Integer todayOnlineMinutes,
    BigDecimal todayTips,
    BigDecimal weeklyTips,
    BigDecimal todayCommission,
    BigDecimal weeklyCommission,
    BigDecimal todayIncentives,
    BigDecimal weeklyIncentives
) {}

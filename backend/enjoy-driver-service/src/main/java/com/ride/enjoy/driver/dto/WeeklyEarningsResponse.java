package com.ride.enjoy.driver.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record WeeklyEarningsResponse(
    LocalDate weekStartDate,
    LocalDate weekEndDate,
    BigDecimal totalGrossEarnings,
    BigDecimal totalCommission,
    BigDecimal totalNetEarnings,
    BigDecimal totalTips,
    BigDecimal totalIncentives,
    Integer totalRides,
    Integer totalOnlineMinutes,
    BigDecimal averageDailyEarnings,
    List<DailyEarningsResponse> dailyBreakdown
) {}

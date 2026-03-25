package com.ride.enjoy.driver.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record DailyEarningsResponse(
    LocalDate date,
    BigDecimal grossEarnings,
    BigDecimal commission,
    BigDecimal netEarnings,
    BigDecimal tips,
    BigDecimal incentiveBonus,
    Integer ridesCompleted,
    Integer onlineMinutes,
    String dayOfWeek
) {}

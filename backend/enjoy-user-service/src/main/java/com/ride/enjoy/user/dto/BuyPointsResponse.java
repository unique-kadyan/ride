package com.ride.enjoy.user.dto;

import java.math.BigDecimal;

public record BuyPointsResponse(
    String orderId,
    BigDecimal amount,
    Integer points,
    Integer bonusPoints,
    String status
) {}

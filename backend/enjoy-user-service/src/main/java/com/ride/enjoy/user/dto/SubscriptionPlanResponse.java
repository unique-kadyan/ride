package com.ride.enjoy.user.dto;

import java.math.BigDecimal;
import java.util.List;

public record SubscriptionPlanResponse(
    Long id,
    String name,
    String description,
    BigDecimal price,
    Integer durationDays,
    Integer ridesIncluded,
    BigDecimal discountPercent,
    List<String> features,
    Boolean priorityBooking,
    Boolean isActive
) {}

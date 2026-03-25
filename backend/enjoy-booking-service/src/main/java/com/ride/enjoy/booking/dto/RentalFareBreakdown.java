package com.ride.enjoy.booking.dto;

import java.math.BigDecimal;

public record RentalFareBreakdown(
    BigDecimal basePrice,
    Integer includedHours,
    Integer includedKms,
    Integer actualHours,
    BigDecimal actualKms,
    Integer extraHours,
    BigDecimal extraKms,
    BigDecimal extraHourRate,
    BigDecimal extraKmRate,
    BigDecimal extraHourCharges,
    BigDecimal extraKmCharges,
    BigDecimal totalExtraCharges,
    BigDecimal discount,
    BigDecimal totalFare
) {}

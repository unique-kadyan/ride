package com.ride.enjoy.booking.dto;

import com.ride.enjoy.booking.enums.SplitType;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public record InitiateFareSplitRequest(
    @NotNull Long userId,
    @NotNull SplitType splitType,
    List<ParticipantInfo> participants
) {
    public record ParticipantInfo(
        Long userId,
        String phone,
        String name,
        java.math.BigDecimal customAmount
    ) {}
}

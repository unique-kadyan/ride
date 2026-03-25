package com.ride.enjoy.booking.dto;

import com.ride.enjoy.booking.enums.FareSplitStatus;
import com.ride.enjoy.booking.enums.SplitType;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record FareSplitResponse(
    Long id,
    Long rideId,
    BigDecimal totalFare,
    SplitType splitType,
    FareSplitStatus status,
    Long createdBy,
    LocalDateTime createdAt,
    LocalDateTime expiresAt,
    List<ParticipantResponse> participants,
    RideInfo rideInfo
) {
    public record ParticipantResponse(
        Long id,
        Long userId,
        String phone,
        String name,
        BigDecimal amount,
        String status,
        LocalDateTime paidAt
    ) {}

    public record RideInfo(
        String pickupAddress,
        String dropAddress,
        LocalDateTime completedAt
    ) {}
}

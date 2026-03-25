package com.ride.enjoy.booking.dto;

import com.ride.enjoy.booking.entity.SOSAlert.SOSStatus;
import java.time.LocalDateTime;

public record SOSResponse(
    Long id,
    Long rideId,
    Long userId,
    Long driverId,
    Double latitude,
    Double longitude,
    String address,
    SOSStatus status,
    LocalDateTime triggeredAt,
    LocalDateTime respondedAt,
    LocalDateTime resolvedAt,
    boolean policeNotified,
    boolean contactsNotified
) {}

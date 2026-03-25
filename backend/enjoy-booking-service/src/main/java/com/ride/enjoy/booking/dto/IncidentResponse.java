package com.ride.enjoy.booking.dto;

import com.ride.enjoy.booking.entity.SafetyIncident.IncidentStatus;
import com.ride.enjoy.booking.entity.SafetyIncident.IncidentType;
import com.ride.enjoy.booking.entity.SafetyIncident.ReporterType;
import java.time.LocalDateTime;

public record IncidentResponse(
    Long id,
    Long rideId,
    Long reporterId,
    ReporterType reporterType,
    Long reportedUserId,
    Long reportedDriverId,
    IncidentType type,
    String description,
    IncidentStatus status,
    Double latitude,
    Double longitude,
    LocalDateTime reportedAt,
    LocalDateTime resolvedAt,
    String actionTaken,
    int severity
) {}

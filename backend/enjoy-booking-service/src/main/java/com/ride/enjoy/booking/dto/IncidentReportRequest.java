package com.ride.enjoy.booking.dto;

import com.ride.enjoy.booking.entity.SafetyIncident.IncidentType;
import com.ride.enjoy.booking.entity.SafetyIncident.ReporterType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record IncidentReportRequest(
    @NotNull Long rideId,
    @NotNull Long reporterId,
    @NotNull ReporterType reporterType,
    Long reportedUserId,
    Long reportedDriverId,
    @NotNull IncidentType type,
    @NotBlank String description,
    Double latitude,
    Double longitude,
    Integer severity
) {}

package com.ride.enjoy.booking.dto;

import java.util.Map;

public record SafetyStatsResponse(
    long activeSOSAlerts,
    long totalSOSToday,
    long totalSOSThisWeek,
    long openIncidents,
    long incidentsToday,
    long incidentsThisWeek,
    Map<String, Long> incidentsByType,
    double averageSOSResponseTimeMinutes
) {}

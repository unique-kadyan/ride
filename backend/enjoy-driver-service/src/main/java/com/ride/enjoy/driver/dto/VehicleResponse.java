package com.ride.enjoy.driver.dto;

import com.ride.enjoy.common.enums.VehicleType;
import java.time.LocalDateTime;

public record VehicleResponse(
    Long id,
    VehicleType vehicleType,
    String registrationNumber,
    String make,
    String model,
    Integer year,
    String color,
    String insuranceNumber,
    LocalDateTime insuranceExpiry,
    boolean isActive,
    boolean isVerified,
    LocalDateTime createdAt
) {}

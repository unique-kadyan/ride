package com.ride.enjoy.driver.dto;

import com.ride.enjoy.common.enums.VehicleType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

public record VehicleRequest(
    @NotNull VehicleType vehicleType,
    @NotBlank String registrationNumber,
    String make,
    String model,
    Integer year,
    String color,
    String insuranceNumber,
    LocalDateTime insuranceExpiry,
    String rcDocumentUrl,
    String insuranceDocumentUrl
) {}

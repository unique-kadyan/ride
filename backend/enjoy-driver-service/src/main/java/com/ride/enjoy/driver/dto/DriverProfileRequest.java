package com.ride.enjoy.driver.dto;

import jakarta.validation.constraints.Email;
import java.time.LocalDateTime;

public record DriverProfileRequest(
    String name,
    @Email String email,
    String profileImageUrl,
    String licenseNumber,
    LocalDateTime licenseExpiry
) {}

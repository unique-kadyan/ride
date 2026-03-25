package com.ride.enjoy.user.dto;

import jakarta.validation.constraints.Email;

public record UserProfileRequest(
    String name,
    @Email String email,
    String profileImageUrl,
    String emergencyContactName,
    String emergencyContactPhone
) {}

package com.ride.enjoy.user.dto;

import com.ride.enjoy.common.enums.KycStatus;
import com.ride.enjoy.common.enums.UserStatus;

import java.time.LocalDateTime;

public record UserProfileResponse(
    Long id,
    String phone,
    String email,
    String name,
    String profileImageUrl,
    UserStatus status,
    KycStatus kycStatus,
    Double rating,
    Integer totalRides,
    String emergencyContactName,
    String emergencyContactPhone,
    LocalDateTime createdAt
) {}

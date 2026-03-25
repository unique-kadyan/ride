package com.ride.enjoy.auth.dto;

public record AuthResponse(
    String accessToken,
    String refreshToken,
    Long userId,
    String phone,
    String name,
    String userType,
    boolean isNewUser
) {}

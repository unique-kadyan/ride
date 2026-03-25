package com.ride.enjoy.common.dto;

import java.time.LocalDateTime;

public record UserDTO(
    Long id,
    String name,
    String phone,
    String email,
    Double rating,
    LocalDateTime createdAt
) {}

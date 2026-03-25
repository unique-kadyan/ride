package com.ride.enjoy.corporate.dto;

import com.ride.enjoy.corporate.entity.CorporateEmployee;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record CorporateEmployeeResponse(
    Long id,
    Long corporateId,
    Long userId,
    String employeeId,
    String email,
    String name,
    String department,
    String designation,
    BigDecimal monthlyRideLimit,
    BigDecimal usedRideLimit,
    BigDecimal availableLimit,
    String status,
    LocalDateTime createdAt,
    LocalDateTime lastRideAt
) {
    public static CorporateEmployeeResponse from(CorporateEmployee employee) {
        return new CorporateEmployeeResponse(
            employee.getId(),
            employee.getCorporateId(),
            employee.getUserId(),
            employee.getEmployeeId(),
            employee.getEmail(),
            employee.getName(),
            employee.getDepartment(),
            employee.getDesignation(),
            employee.getMonthlyRideLimit(),
            employee.getUsedRideLimit(),
            employee.getAvailableLimit(),
            employee.getStatus().name(),
            employee.getCreatedAt(),
            employee.getLastRideAt()
        );
    }
}

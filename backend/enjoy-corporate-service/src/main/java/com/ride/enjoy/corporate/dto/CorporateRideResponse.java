package com.ride.enjoy.corporate.dto;

import com.ride.enjoy.corporate.entity.CorporateRide;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record CorporateRideResponse(
    Long id,
    Long rideId,
    Long corporateId,
    Long employeeId,
    String purpose,
    String projectCode,
    String costCenter,
    String approvalStatus,
    Long approvedBy,
    LocalDateTime approvedAt,
    String approvalNotes,
    Long invoiceId,
    BigDecimal fareAmount,
    String pickupAddress,
    String dropAddress,
    LocalDateTime createdAt,
    LocalDateTime completedAt
) {
    public static CorporateRideResponse from(CorporateRide ride) {
        return new CorporateRideResponse(
            ride.getId(),
            ride.getRideId(),
            ride.getCorporateId(),
            ride.getEmployeeId(),
            ride.getPurpose(),
            ride.getProjectCode(),
            ride.getCostCenter(),
            ride.getApprovalStatus().name(),
            ride.getApprovedBy(),
            ride.getApprovedAt(),
            ride.getApprovalNotes(),
            ride.getInvoiceId(),
            ride.getFareAmount(),
            ride.getPickupAddress(),
            ride.getDropAddress(),
            ride.getCreatedAt(),
            ride.getCompletedAt()
        );
    }
}

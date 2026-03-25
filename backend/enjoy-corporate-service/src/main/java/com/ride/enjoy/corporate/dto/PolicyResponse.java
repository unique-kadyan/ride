package com.ride.enjoy.corporate.dto;

import com.ride.enjoy.corporate.entity.CorporatePolicy;

import java.math.BigDecimal;
import java.time.LocalTime;
import java.util.Arrays;
import java.util.List;

public record PolicyResponse(
    Long id,
    Long corporateId,
    BigDecimal maxFarePerRide,
    BigDecimal maxFarePerDay,
    BigDecimal maxFarePerMonth,
    List<String> allowedVehicleTypes,
    LocalTime allowedStartTime,
    LocalTime allowedEndTime,
    List<String> allowedDays,
    boolean requireApproval,
    BigDecimal approvalThreshold,
    boolean requirePurpose,
    boolean allowPersonalRides,
    int maxRidesPerDay
) {
    public static PolicyResponse from(CorporatePolicy policy) {
        return new PolicyResponse(
            policy.getId(),
            policy.getCorporateId(),
            policy.getMaxFarePerRide(),
            policy.getMaxFarePerDay(),
            policy.getMaxFarePerMonth(),
            Arrays.asList(policy.getAllowedVehicleTypes().split(",")),
            policy.getAllowedStartTime(),
            policy.getAllowedEndTime(),
            Arrays.asList(policy.getAllowedDays().split(",")),
            policy.isRequireApproval(),
            policy.getApprovalThreshold(),
            policy.isRequirePurpose(),
            policy.isAllowPersonalRides(),
            policy.getMaxRidesPerDay()
        );
    }
}

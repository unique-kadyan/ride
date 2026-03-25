package com.ride.enjoy.corporate.dto;

import java.math.BigDecimal;
import java.util.List;

public record ValidateRideResponse(
    boolean allowed,
    boolean requiresApproval,
    Long corporateId,
    Long employeeId,
    String companyName,
    BigDecimal availableCredit,
    BigDecimal employeeLimit,
    List<String> warnings,
    List<String> violations
) {
    public static ValidateRideResponse allowed(Long corporateId, Long employeeId, String companyName,
                                                BigDecimal availableCredit, BigDecimal employeeLimit,
                                                boolean requiresApproval, List<String> warnings) {
        return new ValidateRideResponse(true, requiresApproval, corporateId, employeeId,
            companyName, availableCredit, employeeLimit, warnings, List.of());
    }

    public static ValidateRideResponse denied(List<String> violations) {
        return new ValidateRideResponse(false, false, null, null, null, null, null, List.of(), violations);
    }
}

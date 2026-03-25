package com.ride.enjoy.corporate.dto;

import com.ride.enjoy.corporate.entity.CorporateAccount;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record CorporateAccountResponse(
    Long id,
    String companyName,
    String gstin,
    String billingEmail,
    String billingAddress,
    String contactPerson,
    String contactPhone,
    BigDecimal creditLimit,
    BigDecimal usedCredit,
    BigDecimal availableCredit,
    String status,
    LocalDateTime createdAt,
    LocalDateTime approvedAt,
    int employeeCount,
    int activeEmployeeCount
) {
    public static CorporateAccountResponse from(CorporateAccount account, int employeeCount, int activeEmployeeCount) {
        return new CorporateAccountResponse(
            account.getId(),
            account.getCompanyName(),
            account.getGstin(),
            account.getBillingEmail(),
            account.getBillingAddress(),
            account.getContactPerson(),
            account.getContactPhone(),
            account.getCreditLimit(),
            account.getUsedCredit(),
            account.getAvailableCredit(),
            account.getStatus().name(),
            account.getCreatedAt(),
            account.getApprovedAt(),
            employeeCount,
            activeEmployeeCount
        );
    }
}

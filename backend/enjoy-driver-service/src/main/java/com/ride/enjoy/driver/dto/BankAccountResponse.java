package com.ride.enjoy.driver.dto;

public record BankAccountResponse(
    Long id,
    String maskedAccountNumber,
    String bankName,
    String ifscCode,
    String accountHolderName,
    Boolean isVerified,
    Boolean isPrimary
) {}

package com.ride.enjoy.driver.enums;

public enum PayoutStatus {
    PENDING,      // Payout initiated, waiting for processing
    PROCESSING,   // Payout is being processed
    COMPLETED,    // Payout completed successfully
    FAILED,       // Payout failed
    CANCELLED,    // Payout was cancelled
    ON_HOLD       // Payout is on hold for review
}

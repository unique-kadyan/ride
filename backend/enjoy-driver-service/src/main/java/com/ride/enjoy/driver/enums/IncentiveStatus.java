package com.ride.enjoy.driver.enums;

public enum IncentiveStatus {
    ACTIVE,       // Incentive is currently active
    COMPLETED,    // Target achieved, bonus not yet claimed
    CLAIMED,      // Bonus has been claimed
    EXPIRED,      // Incentive expired without completion
    CANCELLED     // Incentive was cancelled
}

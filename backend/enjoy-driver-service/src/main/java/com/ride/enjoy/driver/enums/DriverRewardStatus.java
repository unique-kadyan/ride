package com.ride.enjoy.driver.enums;

public enum DriverRewardStatus {
    PENDING,    // Reward created but conditions not met
    CREDITED,   // Reward credited to driver wallet
    PAID_OUT,   // Reward has been paid out
    EXPIRED,    // Reward expired
    CANCELLED   // Reward cancelled
}

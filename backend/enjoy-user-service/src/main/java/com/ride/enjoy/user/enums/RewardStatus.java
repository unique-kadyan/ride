package com.ride.enjoy.user.enums;

public enum RewardStatus {
    PENDING,    // Reward created but not yet credited
    CREDITED,   // Reward credited to user wallet/discount
    USED,       // Reward has been used
    EXPIRED,    // Reward expired before use
    CANCELLED   // Reward cancelled (e.g., fraud)
}

package com.ride.enjoy.user.enums;

public enum ReferralStatus {
    PENDING,      // Referee has signed up but not completed first ride
    COMPLETED,    // First ride completed, rewards credited
    EXPIRED,      // Referral expired (e.g., no first ride within 30 days)
    CANCELLED     // Referral cancelled (e.g., fraud detected)
}

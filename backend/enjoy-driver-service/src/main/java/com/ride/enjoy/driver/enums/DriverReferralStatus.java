package com.ride.enjoy.driver.enums;

public enum DriverReferralStatus {
    PENDING,      // Referee driver has signed up but not completed 10 rides
    IN_PROGRESS,  // Referee driver started completing rides
    COMPLETED,    // Referee completed 10 rides, referrer reward credited
    EXPIRED,      // Referral expired (e.g., no activity within 60 days)
    CANCELLED     // Referral cancelled (e.g., fraud detected)
}

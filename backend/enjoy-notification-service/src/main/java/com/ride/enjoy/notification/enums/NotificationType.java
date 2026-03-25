package com.ride.enjoy.notification.enums;

public enum NotificationType {
    // Ride lifecycle notifications - User
    DRIVER_ASSIGNED("Driver Assigned", "Your driver {driverName} is on the way! Vehicle: {vehicleNumber}"),
    DRIVER_ARRIVED("Driver Arrived", "Your driver has arrived at the pickup location. OTP: {otp}"),
    RIDE_STARTED("Ride Started", "Your ride has started. Enjoy your journey!"),
    RIDE_COMPLETED("Ride Completed", "Your ride is complete. Fare: Rs.{fare}. Thank you for riding with us!"),
    RIDE_CANCELLED_BY_DRIVER("Ride Cancelled", "Sorry, your driver cancelled the ride. We are finding a new driver."),

    // Ride lifecycle notifications - Driver
    NEW_RIDE_REQUEST("New Ride Request", "New ride request from {pickupAddress} to {dropAddress}. Estimated fare: Rs.{fare}"),
    RIDE_CANCELLED_BY_USER("Ride Cancelled", "The user has cancelled the ride request."),
    RIDE_REMINDER("Upcoming Ride", "Reminder: You have a scheduled ride at {scheduledTime}"),

    // Payment notifications
    PAYMENT_RECEIVED("Payment Received", "Payment of Rs.{amount} received for ride #{rideId}"),
    PAYMENT_FAILED("Payment Failed", "Payment failed for ride #{rideId}. Please try again."),
    WALLET_CREDITED("Wallet Credited", "Rs.{amount} has been credited to your wallet."),
    WALLET_DEBITED("Wallet Debited", "Rs.{amount} has been debited from your wallet."),

    // Promotional notifications
    PROMO_CODE("Special Offer", "{message}"),
    NEW_FEATURE("New Feature", "{message}"),

    // Account notifications
    ACCOUNT_VERIFIED("Account Verified", "Your account has been verified successfully!"),
    KYC_APPROVED("KYC Approved", "Your KYC documents have been approved."),
    KYC_REJECTED("KYC Rejected", "Your KYC documents were rejected. Reason: {reason}"),
    PROFILE_UPDATED("Profile Updated", "Your profile has been updated successfully."),

    // Driver specific
    EARNINGS_SUMMARY("Daily Earnings", "Today's earnings: Rs.{earnings}. Total rides: {rideCount}"),
    INCENTIVE_EARNED("Incentive Earned", "Congratulations! You earned Rs.{amount} bonus for completing {target} rides."),

    // System notifications
    MAINTENANCE("System Maintenance", "Scheduled maintenance on {date}. Service may be unavailable."),
    BROADCAST("Announcement", "{message}"),

    // Safety notifications
    SOS_ALERT("SOS Alert", "Emergency alert triggered for ride #{rideId}"),
    SAFETY_CHECK("Safety Check", "Are you safe? Tap to confirm.");

    private final String defaultTitle;
    private final String defaultBody;

    NotificationType(String defaultTitle, String defaultBody) {
        this.defaultTitle = defaultTitle;
        this.defaultBody = defaultBody;
    }

    public String getDefaultTitle() {
        return defaultTitle;
    }

    public String getDefaultBody() {
        return defaultBody;
    }
}

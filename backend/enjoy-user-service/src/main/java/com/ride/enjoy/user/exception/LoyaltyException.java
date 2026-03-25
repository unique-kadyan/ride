package com.ride.enjoy.user.exception;

public class LoyaltyException extends RuntimeException {

    private final String errorCode;

    public LoyaltyException(String message) {
        super(message);
        this.errorCode = "LOYALTY_ERROR";
    }

    public LoyaltyException(String message, String errorCode) {
        super(message);
        this.errorCode = errorCode;
    }

    public String getErrorCode() {
        return errorCode;
    }

    public static LoyaltyException insufficientPoints() {
        return new LoyaltyException("Insufficient points to redeem this reward", "INSUFFICIENT_POINTS");
    }

    public static LoyaltyException rewardNotFound() {
        return new LoyaltyException("Reward not found or not available", "REWARD_NOT_FOUND");
    }

    public static LoyaltyException rewardNotEligible() {
        return new LoyaltyException("You are not eligible for this reward based on your tier", "NOT_ELIGIBLE");
    }

    public static LoyaltyException couponNotFound() {
        return new LoyaltyException("Coupon code not found", "COUPON_NOT_FOUND");
    }

    public static LoyaltyException couponExpired() {
        return new LoyaltyException("Coupon has expired", "COUPON_EXPIRED");
    }

    public static LoyaltyException couponAlreadyUsed() {
        return new LoyaltyException("Coupon has already been used", "COUPON_ALREADY_USED");
    }
}

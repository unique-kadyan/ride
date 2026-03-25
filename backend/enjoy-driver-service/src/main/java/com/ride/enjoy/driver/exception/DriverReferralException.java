package com.ride.enjoy.driver.exception;

public class DriverReferralException extends RuntimeException {

    public DriverReferralException(String message) {
        super(message);
    }

    public DriverReferralException(String message, Throwable cause) {
        super(message, cause);
    }
}

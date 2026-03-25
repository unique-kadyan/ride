package com.ride.enjoy.booking.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.BAD_REQUEST)
public class FareSplitException extends RuntimeException {

    public FareSplitException(String message) {
        super(message);
    }

    public FareSplitException(String message, Throwable cause) {
        super(message, cause);
    }
}

package com.ksr.crave_lab_backend.exception;

// Thrown when the code is wrong, too old, or was never asked for.
public class InvalidOtpException extends RuntimeException {

    public InvalidOtpException(String message) {
        super(message);
    }
}

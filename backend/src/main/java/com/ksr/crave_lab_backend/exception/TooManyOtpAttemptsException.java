package com.ksr.crave_lab_backend.exception;

// Thrown when a phone number is locked after too many wrong codes.
public class TooManyOtpAttemptsException extends RuntimeException {

    public TooManyOtpAttemptsException() {
        super("Too many wrong codes. Please try again in a few minutes.");
    }
}

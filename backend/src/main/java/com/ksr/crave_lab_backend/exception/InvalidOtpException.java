package com.ksr.crave_lab_backend.exception;

// Same message for a wrong, old or missing code, so it gives no hints.
public class InvalidOtpException extends RuntimeException {

    public InvalidOtpException() {
        super("That code is wrong or has expired");
    }
}

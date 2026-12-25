package com.ksr.crave_lab_backend.exception;

// Thrown when a refresh token doesn't exist, is already revoked, is
// expired, or belongs to the wrong side (e.g. a customer token used
// on the staff refresh endpoint).
public class InvalidRefreshTokenException extends RuntimeException {

    public InvalidRefreshTokenException() {
        super("Invalid or expired refresh token");
    }
}

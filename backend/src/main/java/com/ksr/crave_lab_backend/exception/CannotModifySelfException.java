package com.ksr.crave_lab_backend.exception;

// Thrown when a Super Admin tries to deactivate their own account -
// blocked so they can never accidentally lock themselves out.
public class CannotModifySelfException extends RuntimeException {

    public CannotModifySelfException(String message) {
        super(message);
    }
}

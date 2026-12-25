package com.ksr.crave_lab_backend.exception;

// Thrown when the current password is wrong while changing your own password.
public class WrongPasswordException extends RuntimeException {

    public WrongPasswordException() {
        super("Current password is incorrect");
    }
}

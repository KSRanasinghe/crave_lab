package com.ksr.crave_lab_backend.exception;

// Thrown when a customer changes to a phone number that already has a record.
public class PhoneTakenException extends RuntimeException {

    public PhoneTakenException() {
        super("This phone number is already in use.");
    }
}

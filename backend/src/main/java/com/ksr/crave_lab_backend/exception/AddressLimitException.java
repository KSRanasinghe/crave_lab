package com.ksr.crave_lab_backend.exception;

// Thrown when a customer already has the most addresses allowed.
public class AddressLimitException extends RuntimeException {

    public AddressLimitException(int max) {
        super("You can save up to " + max + " addresses. Delete one to add a new one.");
    }
}

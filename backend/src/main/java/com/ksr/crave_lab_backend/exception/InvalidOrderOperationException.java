package com.ksr.crave_lab_backend.exception;

// Generic "that doesn't make sense for this order" exception - e.g. marking
// an already-paid order as paid again, or setting a pickup-only status on
// a delivery order. Reusable across the order flow instead of one
// exception class per specific rule.
public class InvalidOrderOperationException extends RuntimeException {

    public InvalidOrderOperationException(String message) {
        super(message);
    }
}

package com.ksr.crave_lab_backend.exception;

// Thrown when an end date is before its start date, e.g. a promotion's
// end date coming before its start date.
public class InvalidDateRangeException extends RuntimeException {

    public InvalidDateRangeException(String message) {
        super(message);
    }
}

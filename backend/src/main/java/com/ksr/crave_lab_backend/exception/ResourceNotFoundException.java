package com.ksr.crave_lab_backend.exception;

// Generic "that thing doesn't exist" exception, reusable across entities
// instead of writing one exception class per entity.
public class ResourceNotFoundException extends RuntimeException {

    public ResourceNotFoundException(String message) {
        super(message);
    }
}

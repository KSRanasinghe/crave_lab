package com.ksr.crave_lab_backend.exception;

// Thrown when creating a staff user with a username that's already taken.
public class DuplicateUsernameException extends RuntimeException {

    public DuplicateUsernameException(String username) {
        super("Username '" + username + "' is already taken");
    }
}

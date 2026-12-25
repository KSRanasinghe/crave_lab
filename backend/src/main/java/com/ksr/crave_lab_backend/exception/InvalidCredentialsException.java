package com.ksr.crave_lab_backend.exception;

// Thrown on login when the username/password don't match.
// Kept as one generic message (not "no such user" vs "wrong password")
// so we don't reveal to an attacker whether a username exists.
public class InvalidCredentialsException extends RuntimeException {

    public InvalidCredentialsException() {
        super("Invalid username or password");
    }
}

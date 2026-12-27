package com.ksr.crave_lab_backend.exception;

import lombok.Getter;

// Thrown when a phone number has to wait, after too many codes or wrong tries.
@Getter
public class OtpWaitException extends RuntimeException {

    private final long secondsLeft;

    // Example: "Too many wrong codes. Try again" becomes "Too many wrong codes. Try again in 15 minutes."
    public OtpWaitException(String message, long secondsLeft) {
        super(message + " in " + toText(secondsLeft) + ".");
        this.secondsLeft = secondsLeft;
    }

    private static String toText(long seconds) {
        if (seconds < 60) {
            return seconds + (seconds == 1 ? " second" : " seconds");
        }
        long minutes = Math.ceilDiv(seconds, 60);
        return minutes + (minutes == 1 ? " minute" : " minutes");
    }
}

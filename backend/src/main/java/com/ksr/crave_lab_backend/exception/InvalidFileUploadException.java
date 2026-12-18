package com.ksr.crave_lab_backend.exception;

// Thrown when an uploaded file fails basic checks (empty, wrong type, too large).
public class InvalidFileUploadException extends RuntimeException {

    public InvalidFileUploadException(String message) {
        super(message);
    }
}

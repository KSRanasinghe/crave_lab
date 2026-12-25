package com.ksr.crave_lab_backend.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.MultipartException;
import org.springframework.web.multipart.support.MissingServletRequestPartException;

// Catches exceptions thrown anywhere in a controller/service and turns
// them into a clean JSON error response instead of a raw stack trace.
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(InvalidCredentialsException.class)
    public ResponseEntity<ErrorResDto> handleInvalidCredentials(InvalidCredentialsException ex) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(new ErrorResDto(ex.getMessage()));
    }

    @ExceptionHandler(WrongPasswordException.class)
    public ResponseEntity<ErrorResDto> handleWrongPassword(WrongPasswordException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new ErrorResDto(ex.getMessage()));
    }

    @ExceptionHandler(InvalidRefreshTokenException.class)
    public ResponseEntity<ErrorResDto> handleInvalidRefreshToken(InvalidRefreshTokenException ex) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(new ErrorResDto(ex.getMessage()));
    }

    @ExceptionHandler(DuplicateUsernameException.class)
    public ResponseEntity<ErrorResDto> handleDuplicateUsername(DuplicateUsernameException ex) {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(new ErrorResDto(ex.getMessage()));
    }

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ErrorResDto> handleResourceNotFound(ResourceNotFoundException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new ErrorResDto(ex.getMessage()));
    }

    @ExceptionHandler(CannotModifySelfException.class)
    public ResponseEntity<ErrorResDto> handleCannotModifySelf(CannotModifySelfException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new ErrorResDto(ex.getMessage()));
    }

    @ExceptionHandler(InvalidDateRangeException.class)
    public ResponseEntity<ErrorResDto> handleInvalidDateRange(InvalidDateRangeException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new ErrorResDto(ex.getMessage()));
    }

    @ExceptionHandler(InvalidOrderOperationException.class)
    public ResponseEntity<ErrorResDto> handleInvalidOrderOperation(InvalidOrderOperationException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new ErrorResDto(ex.getMessage()));
    }

    @ExceptionHandler(InvalidCatalogOperationException.class)
    public ResponseEntity<ErrorResDto> handleInvalidCatalogOperation(InvalidCatalogOperationException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new ErrorResDto(ex.getMessage()));
    }

    @ExceptionHandler(InvalidFileUploadException.class)
    public ResponseEntity<ErrorResDto> handleInvalidFileUpload(InvalidFileUploadException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new ErrorResDto(ex.getMessage()));
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<ErrorResDto> handleMaxUploadSizeExceeded(MaxUploadSizeExceededException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new ErrorResDto("Image must be smaller than 5 MB."));
    }

    @ExceptionHandler(MissingServletRequestPartException.class)
    public ResponseEntity<ErrorResDto> handleMissingRequestPart(MissingServletRequestPartException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new ErrorResDto("No file was uploaded."));
    }

    // Catch-all for any other malformed multipart request (e.g. not sent as multipart/form-data at all).
    @ExceptionHandler(MultipartException.class)
    public ResponseEntity<ErrorResDto> handleMultipart(MultipartException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new ErrorResDto("No file was uploaded."));
    }
}

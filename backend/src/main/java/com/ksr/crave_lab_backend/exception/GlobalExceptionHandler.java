package com.ksr.crave_lab_backend.exception;

import com.ksr.crave_lab_backend.dto.ErrorResDto;
import com.ksr.crave_lab_backend.dto.OtpWaitResDto;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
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

    @ExceptionHandler(InvalidOtpException.class)
    public ResponseEntity<ErrorResDto> handleInvalidOtp(InvalidOtpException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new ErrorResDto(ex.getMessage()));
    }

    @ExceptionHandler(OtpWaitException.class)
    public ResponseEntity<OtpWaitResDto> handleOtpWait(OtpWaitException ex) {
        return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(new OtpWaitResDto(ex.getMessage(), ex.getSecondsLeft()));
    }

    @ExceptionHandler(DuplicateUsernameException.class)
    public ResponseEntity<ErrorResDto> handleDuplicateUsername(DuplicateUsernameException ex) {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(new ErrorResDto(ex.getMessage()));
    }

    @ExceptionHandler(PhoneTakenException.class)
    public ResponseEntity<ErrorResDto> handlePhoneTaken(PhoneTakenException ex) {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(new ErrorResDto(ex.getMessage()));
    }

    @ExceptionHandler(AddressLimitException.class)
    public ResponseEntity<ErrorResDto> handleAddressLimit(AddressLimitException ex) {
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

    // A field broke one of the rules written on the request class.
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResDto> handleInvalidFields(MethodArgumentNotValidException ex) {
        String message = ex.getBindingResult().getAllErrors().getFirst().getDefaultMessage();
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new ErrorResDto(message));
    }

    // The request couldn't be read, e.g. text where a number should be.
    @ExceptionHandler({HttpMessageNotReadableException.class, MethodArgumentTypeMismatchException.class,
            MissingServletRequestParameterException.class})
    public ResponseEntity<ErrorResDto> handleUnreadableRequest(Exception ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new ErrorResDto("Some of the details sent are not valid."));
    }

    // Two people saved the same thing at once, e.g. the same new phone number.
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ErrorResDto> handleDataConflict(DataIntegrityViolationException ex) {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(new ErrorResDto("This was saved by someone else just now. Please try again."));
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

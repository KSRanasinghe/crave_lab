package com.ksr.crave_lab_backend.exception;

import lombok.AllArgsConstructor;
import lombok.Getter;

// A simple, consistent shape for error responses sent to the frontend.
@Getter
@AllArgsConstructor
public class ErrorResDto {
    private final String message;
}

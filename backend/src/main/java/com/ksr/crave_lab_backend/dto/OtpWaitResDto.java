package com.ksr.crave_lab_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

// The page uses the seconds to show a countdown.
@Getter
@AllArgsConstructor
public class OtpWaitResDto {
    private final String message;
    private final long retryAfterSeconds;
}

package com.ksr.crave_lab_backend.dto;

import lombok.Builder;
import lombok.Getter;

// The generated password is only ever returned here, once, right after it's
// created - it's never stored or retrievable again (only its hash is kept).
@Getter
@Builder
public class GeneratePasswordResDto {
    private final String username;
    private final String newPassword;
}

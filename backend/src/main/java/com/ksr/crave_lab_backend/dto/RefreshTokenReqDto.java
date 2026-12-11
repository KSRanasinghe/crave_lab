package com.ksr.crave_lab_backend.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RefreshTokenReqDto {

    @NotBlank(message = "Refresh token is required")
    private String refreshToken;
}

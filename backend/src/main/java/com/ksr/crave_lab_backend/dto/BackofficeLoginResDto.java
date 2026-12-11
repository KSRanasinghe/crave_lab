package com.ksr.crave_lab_backend.dto;

import com.ksr.crave_lab_backend.model.enums.BackofficeRole;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class BackofficeLoginResDto {

    private final String accessToken;
    private final String refreshToken;
    private final String username;
    private final BackofficeRole role;
}

package com.ksr.crave_lab_backend.controller;

import com.ksr.crave_lab_backend.dto.BackofficeLoginReqDto;
import com.ksr.crave_lab_backend.dto.BackofficeLoginResDto;
import com.ksr.crave_lab_backend.dto.RefreshTokenReqDto;
import com.ksr.crave_lab_backend.service.BackofficeAuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/backoffice/auth")
@RequiredArgsConstructor
public class BackofficeAuthController {

    private final BackofficeAuthService backofficeAuthService;

    @PostMapping("/login")
    public BackofficeLoginResDto login(@Valid @RequestBody BackofficeLoginReqDto request) {
        return backofficeAuthService.login(request);
    }

    @PostMapping("/refresh")
    public BackofficeLoginResDto refresh(@Valid @RequestBody RefreshTokenReqDto request) {
        return backofficeAuthService.refresh(request.getRefreshToken());
    }
}

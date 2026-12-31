package com.ksr.crave_lab_backend.controller;

import com.ksr.crave_lab_backend.dto.CustomerLoginResDto;
import com.ksr.crave_lab_backend.dto.RefreshTokenReqDto;
import com.ksr.crave_lab_backend.dto.SendOtpReqDto;
import com.ksr.crave_lab_backend.dto.SendOtpResDto;
import com.ksr.crave_lab_backend.dto.VerifyOtpReqDto;
import com.ksr.crave_lab_backend.service.CustomerAuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class CustomerAuthController {

    private final CustomerAuthService customerAuthService;

    @PostMapping("/send-otp")
    public SendOtpResDto sendOtp(@Valid @RequestBody SendOtpReqDto request) {
        return customerAuthService.sendOtp(request.getPhone());
    }

    @PostMapping("/verify-otp")
    public CustomerLoginResDto verifyOtp(@Valid @RequestBody VerifyOtpReqDto request) {
        return customerAuthService.verifyOtp(request.getPhone(), request.getCode());
    }

    @PostMapping("/refresh")
    public CustomerLoginResDto refresh(@Valid @RequestBody RefreshTokenReqDto request) {
        return customerAuthService.refresh(request.getRefreshToken());
    }
}

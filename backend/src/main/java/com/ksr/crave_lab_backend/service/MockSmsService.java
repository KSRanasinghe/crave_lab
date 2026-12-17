package com.ksr.crave_lab_backend.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Profile;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

// Dev-only stand-in for a real SMS gateway (see PRD 2/3.1) - no external
// call, just logs the OTP so it can be read off the console while testing.
@Slf4j
@Service
@Profile("dev")
public class MockSmsService implements SmsService {

    @Override
    @Async
    public void sendOtp(String phoneNumber, String otpCode) {
        log.info("[MOCK SMS] OTP for {}: {}", phoneNumber, otpCode);
    }
}

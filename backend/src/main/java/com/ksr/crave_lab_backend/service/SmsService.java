package com.ksr.crave_lab_backend.service;

// Sends an OTP by SMS (see PRD 2/3.1). Decouples OTP business logic from
// the actual delivery mechanism - MockSmsService (dev) just logs it,
// GatewaySmsService (prod) is a template for a real gateway later.
public interface SmsService {

    void sendOtp(String phoneNumber, String otpCode);
}

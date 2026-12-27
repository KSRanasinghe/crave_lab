package com.ksr.crave_lab_backend.service;

import com.ksr.crave_lab_backend.dto.CustomerLoginResDto;
import com.ksr.crave_lab_backend.exception.InvalidOtpException;
import com.ksr.crave_lab_backend.exception.TooManyOtpAttemptsException;
import com.ksr.crave_lab_backend.model.Customer;
import com.ksr.crave_lab_backend.model.CustomerRefreshToken;
import com.ksr.crave_lab_backend.model.OtpVerification;
import com.ksr.crave_lab_backend.repo.OtpVerificationRepo;
import com.ksr.crave_lab_backend.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;

// Customer login with a phone number and a 6-digit code (see PRD 3.1).
@Service
@RequiredArgsConstructor
public class CustomerAuthService {

    private static final SecureRandom RANDOM = new SecureRandom();
    private static final Duration CODE_LIFETIME = Duration.ofMinutes(5);
    private static final Duration LOCK_TIME = Duration.ofMinutes(15);
    private static final int MAX_ATTEMPTS = 3;

    private final OtpVerificationRepo otpVerificationRepo;
    private final PasswordEncoder passwordEncoder;
    private final SmsService smsService;
    private final CustomerService customerService;
    private final CustomerRefreshTokenService customerRefreshTokenService;
    private final JwtService jwtService;

    @Transactional
    public void sendOtp(String phone) {
        // Reuse the unused row, so an older code stops working.
        OtpVerification otp = otpVerificationRepo.findFirstByPhoneAndUsedFalseOrderByCreatedAtDesc(phone)
                .orElseGet(OtpVerification::new);

        // Asking for a new code must not give extra tries.
        if (isActive(otp)) {
            checkNotLocked(otp);
        } else {
            otp.setAttemptCount(0);
        }

        String code = String.format("%06d", RANDOM.nextInt(1_000_000));
        otp.setPhone(phone);
        otp.setCode(passwordEncoder.encode(code));
        otp.setExpiresAt(Instant.now().plus(CODE_LIFETIME));
        otpVerificationRepo.save(otp);

        smsService.sendOtp(phone, code);
    }

    // The wrong tries must stay saved even when we throw an error.
    @Transactional(noRollbackFor = {InvalidOtpException.class, TooManyOtpAttemptsException.class})
    public CustomerLoginResDto verifyOtp(String phone, String code) {
        OtpVerification otp = otpVerificationRepo.findFirstByPhoneAndUsedFalseOrderByCreatedAtDesc(phone)
                .filter(this::isActive)
                .orElseThrow(InvalidOtpException::new);
        checkNotLocked(otp);

        if (!passwordEncoder.matches(code, otp.getCode())) {
            countWrongTry(otp);
            throw new InvalidOtpException();
        }

        otp.setUsed(true);
        return buildLoginResponse(customerService.findOrCreateAccount(phone));
    }

    private boolean isActive(OtpVerification otp) {
        return otp.getExpiresAt() != null && otp.getExpiresAt().isAfter(Instant.now());
    }

    private void checkNotLocked(OtpVerification otp) {
        if (otp.getAttemptCount() >= MAX_ATTEMPTS) {
            throw new TooManyOtpAttemptsException();
        }
    }

    // The last wrong try locks this phone for a while.
    private void countWrongTry(OtpVerification otp) {
        otp.setAttemptCount(otp.getAttemptCount() + 1);
        if (otp.getAttemptCount() >= MAX_ATTEMPTS) {
            otp.setExpiresAt(Instant.now().plus(LOCK_TIME));
            throw new TooManyOtpAttemptsException();
        }
    }

    private CustomerLoginResDto buildLoginResponse(Customer customer) {
        CustomerRefreshToken refreshToken = customerRefreshTokenService.issueFor(customer);

        return CustomerLoginResDto.builder()
                .accessToken(jwtService.generateAccessToken(customer.getUuid().toString(), Map.of("type", "CUSTOMER")))
                .refreshToken(refreshToken.getToken())
                .customer(customerService.toResDto(customer))
                .build();
    }
}

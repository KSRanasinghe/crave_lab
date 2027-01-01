package com.ksr.crave_lab_backend.service;

import com.ksr.crave_lab_backend.dto.CustomerLoginResDto;
import com.ksr.crave_lab_backend.dto.SendOtpResDto;
import com.ksr.crave_lab_backend.exception.InvalidOtpException;
import com.ksr.crave_lab_backend.exception.InvalidRefreshTokenException;
import com.ksr.crave_lab_backend.exception.OtpWaitException;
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
import java.util.List;
import java.util.Map;

// Customer login with a phone number and a 6-digit code (see PRD 3.1).
@Service
@RequiredArgsConstructor
public class CustomerAuthService {

    private static final SecureRandom RANDOM = new SecureRandom();
    private static final Duration CODE_LIFETIME = Duration.ofMinutes(5);
    private static final Duration LOCK_TIME = Duration.ofMinutes(15);
    private static final int MAX_ATTEMPTS = 3;
    // The wait after the 1st, 2nd, 3rd and 4th code.
    private static final List<Duration> RESEND_WAITS =
            List.of(Duration.ZERO, Duration.ofSeconds(30), Duration.ofSeconds(60), LOCK_TIME);

    private final OtpVerificationRepo otpVerificationRepo;
    private final PasswordEncoder passwordEncoder;
    private final SmsService smsService;
    private final CustomerService customerService;
    private final CustomerRefreshTokenService customerRefreshTokenService;
    private final JwtService jwtService;

    @Transactional
    public SendOtpResDto sendOtp(String phone) {
        otpVerificationRepo.lockPhone(phone);

        // Reuse the unused row, so an older code stops working.
        OtpVerification otp = otpVerificationRepo.findFirstByPhoneAndUsedFalseOrderByCreatedAtDesc(phone)
                .orElseGet(OtpVerification::new);
        Instant now = Instant.now();

        // Asking for a new code must not give extra tries.
        if (isActive(otp)) {
            checkNotLocked(otp);
        } else {
            otp.setAttemptCount(0);
        }
        checkResendWait(otp, now);

        String code = String.format("%06d", RANDOM.nextInt(1_000_000));
        otp.setPhone(phone);
        otp.setCode(passwordEncoder.encode(code));
        otp.setExpiresAt(now.plus(CODE_LIFETIME));
        otp.setSentCount(otp.getSentCount() + 1);
        otp.setLastSentAt(now);
        otpVerificationRepo.save(otp);

        smsService.sendOtp(phone, code);
        return new SendOtpResDto(waitAfter(otp.getSentCount()).toSeconds());
    }

    // The wrong tries must stay saved even when we throw an error.
    @Transactional(noRollbackFor = {InvalidOtpException.class, OtpWaitException.class})
    public CustomerLoginResDto verifyOtp(String phone, String code) {
        checkCode(phone, code);
        Customer customer = customerService.findOrCreateAccount(phone);
        return buildLoginResponse(customer, customerRefreshTokenService.issueFor(customer));
    }

    // Swaps the old refresh token for new tokens, so the customer stays logged in.
    @Transactional
    public CustomerLoginResDto refresh(String oldRefreshToken) {
        CustomerRefreshToken newRefreshToken = customerRefreshTokenService.rotate(oldRefreshToken)
                .orElseThrow(InvalidRefreshTokenException::new);
        return buildLoginResponse(newRefreshToken.getCustomer(), newRefreshToken);
    }

    // Only this device is logged out. Other devices have their own token.
    @Transactional
    public void logOut(String refreshToken) {
        customerRefreshTokenService.revoke(refreshToken);
    }

    // Also used when a customer changes their phone number.
    @Transactional(noRollbackFor = {InvalidOtpException.class, OtpWaitException.class})
    public void checkCode(String phone, String code) {
        OtpVerification otp = otpVerificationRepo.findFirstByPhoneAndUsedFalseOrderByCreatedAtDesc(phone)
                .filter(this::isActive)
                .orElseThrow(() -> new InvalidOtpException("That code has expired. Please ask for a new one."));
        checkNotLocked(otp);

        if (!passwordEncoder.matches(code, otp.getCode())) {
            throw wrongCode(otp);
        }

        otp.setUsed(true);
    }

    private boolean isActive(OtpVerification otp) {
        return otp.getExpiresAt() != null && otp.getExpiresAt().isAfter(Instant.now());
    }

    private void checkNotLocked(OtpVerification otp) {
        if (otp.getAttemptCount() >= MAX_ATTEMPTS) {
            throw locked(otp);
        }
    }

    private OtpWaitException locked(OtpVerification otp) {
        return new OtpWaitException("Too many wrong codes. Try again", secondsBetween(Instant.now(), otp.getExpiresAt()));
    }

    // Counts the wrong try. The last one locks this phone for a while.
    private RuntimeException wrongCode(OtpVerification otp) {
        otp.setAttemptCount(otp.getAttemptCount() + 1);
        int triesLeft = MAX_ATTEMPTS - otp.getAttemptCount();
        if (triesLeft == 0) {
            otp.setExpiresAt(Instant.now().plus(LOCK_TIME));
            return locked(otp);
        }
        return new InvalidOtpException("That code is wrong. " + triesLeft + (triesLeft == 1 ? " try left." : " tries left."));
    }

    // Each new code has a longer wait. After 15 quiet minutes the count starts again.
    private void checkResendWait(OtpVerification otp, Instant now) {
        if (otp.getLastSentAt() == null || !otp.getLastSentAt().plus(LOCK_TIME).isAfter(now)) {
            otp.setSentCount(0);
            return;
        }

        Instant nextAllowed = otp.getLastSentAt().plus(waitAfter(otp.getSentCount()));
        if (nextAllowed.isAfter(now)) {
            throw new OtpWaitException("You can ask for a new code", secondsBetween(now, nextAllowed));
        }
    }

    private Duration waitAfter(int sentCount) {
        return RESEND_WAITS.get(sentCount - 1);
    }

    // Rounded up, so the page never tries a moment too early.
    private long secondsBetween(Instant from, Instant to) {
        return Duration.between(from, to).plusMillis(999).toSeconds();
    }

    private CustomerLoginResDto buildLoginResponse(Customer customer, CustomerRefreshToken refreshToken) {
        return CustomerLoginResDto.builder()
                .accessToken(jwtService.generateAccessToken(customer.getUuid().toString(), Map.of("type", "CUSTOMER")))
                .refreshToken(refreshToken.getToken())
                .customer(customerService.toResDto(customer))
                .build();
    }
}

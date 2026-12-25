package com.ksr.crave_lab_backend.service;

import com.ksr.crave_lab_backend.dto.BackofficeLoginReqDto;
import com.ksr.crave_lab_backend.dto.BackofficeLoginResDto;
import com.ksr.crave_lab_backend.exception.InvalidCredentialsException;
import com.ksr.crave_lab_backend.exception.InvalidRefreshTokenException;
import com.ksr.crave_lab_backend.model.BackofficeRefreshToken;
import com.ksr.crave_lab_backend.model.BackofficeUser;
import com.ksr.crave_lab_backend.repo.BackofficeUserRepo;
import com.ksr.crave_lab_backend.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Map;

// Staff login (see PRD 3.2) - plain username + password. The customer
// side logs in with a phone number + OTP instead (see PRD 3.3); email on
// a customer's profile is optional and never used to log in.
@Service
@RequiredArgsConstructor
public class BackofficeAuthService {

    private final BackofficeUserRepo backofficeUserRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final BackofficeRefreshTokenService backofficeRefreshTokenService;

    public BackofficeLoginResDto login(BackofficeLoginReqDto request) {
        BackofficeUser user = backofficeUserRepo.findByUsername(request.getUsername())
                .orElseThrow(InvalidCredentialsException::new);

        if (!user.isActive() || !passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new InvalidCredentialsException();
        }

        BackofficeRefreshToken refreshToken = backofficeRefreshTokenService.issueFor(user);
        return buildLoginResponse(user, refreshToken);
    }

    // Exchanges an existing, still-valid refresh token for a new access
    // token (and a new refresh token - see BackofficeRefreshTokenService "rotation").
    public BackofficeLoginResDto refresh(String oldRefreshToken) {
        BackofficeRefreshToken newRefreshToken = backofficeRefreshTokenService.rotate(oldRefreshToken)
                .orElseThrow(InvalidRefreshTokenException::new);

        BackofficeUser user = newRefreshToken.getBackofficeUser();
        if (!user.isActive()) {
            throw new InvalidRefreshTokenException();
        }

        return buildLoginResponse(user, newRefreshToken);
    }

    private BackofficeLoginResDto buildLoginResponse(BackofficeUser user, BackofficeRefreshToken refreshToken) {
        String accessToken = jwtService.generateAccessToken(
                user.getUuid().toString(),
                Map.of("type", "STAFF", "role", user.getRole().name(), "tokenVersion", user.getTokenVersion())
        );

        return BackofficeLoginResDto.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken.getToken())
                .username(user.getUsername())
                .role(user.getRole())
                .build();
    }
}

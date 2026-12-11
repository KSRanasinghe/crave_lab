package com.ksr.crave_lab_backend.service;

import com.ksr.crave_lab_backend.dto.BackofficeLoginReqDto;
import com.ksr.crave_lab_backend.dto.BackofficeLoginResDto;
import com.ksr.crave_lab_backend.exception.InvalidCredentialsException;
import com.ksr.crave_lab_backend.exception.InvalidRefreshTokenException;
import com.ksr.crave_lab_backend.model.BackofficeUser;
import com.ksr.crave_lab_backend.model.RefreshToken;
import com.ksr.crave_lab_backend.repo.BackofficeUserRepo;
import com.ksr.crave_lab_backend.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Map;

// Staff login (see PRD 3.2) - plain username + password, unlike the
// customer side which uses a magic link instead.
@Service
@RequiredArgsConstructor
public class BackofficeAuthService {

    private final BackofficeUserRepo backofficeUserRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final RefreshTokenService refreshTokenService;

    public BackofficeLoginResDto login(BackofficeLoginReqDto request) {
        BackofficeUser user = backofficeUserRepo.findByUsername(request.getUsername())
                .orElseThrow(InvalidCredentialsException::new);

        if (!user.isActive() || !passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new InvalidCredentialsException();
        }

        RefreshToken refreshToken = refreshTokenService.issueForBackofficeUser(user);
        return buildLoginResponse(user, refreshToken);
    }

    // Exchanges an existing, still-valid refresh token for a new access
    // token (and a new refresh token - see RefreshTokenService "rotation").
    public BackofficeLoginResDto refresh(String oldRefreshToken) {
        RefreshToken newRefreshToken = refreshTokenService.rotate(oldRefreshToken)
                .orElseThrow(InvalidRefreshTokenException::new);

        BackofficeUser user = newRefreshToken.getBackofficeUser();
        // Not a staff token at all (e.g. a customer's refresh token sent here by mistake).
        if (user == null || !user.isActive()) {
            throw new InvalidRefreshTokenException();
        }

        return buildLoginResponse(user, newRefreshToken);
    }

    private BackofficeLoginResDto buildLoginResponse(BackofficeUser user, RefreshToken refreshToken) {
        String accessToken = jwtService.generateAccessToken(
                user.getUuid().toString(),
                Map.of("type", "STAFF", "role", user.getRole().name())
        );

        return BackofficeLoginResDto.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken.getToken())
                .username(user.getUsername())
                .role(user.getRole())
                .build();
    }
}

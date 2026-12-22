package com.ksr.crave_lab_backend.service;

import com.ksr.crave_lab_backend.model.BackofficeRefreshToken;
import com.ksr.crave_lab_backend.model.BackofficeUser;
import com.ksr.crave_lab_backend.repo.BackofficeRefreshTokenRepo;
import com.ksr.crave_lab_backend.util.RefreshTokenUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

// Creates and rotates a staff member's refresh tokens (see PRD 3.3).
@Service
@RequiredArgsConstructor
public class BackofficeRefreshTokenService {

    private final BackofficeRefreshTokenRepo backofficeRefreshTokenRepo;

    @Value("${jwt.refresh-token-expiration}")
    private long refreshTokenExpirationMs;

    public BackofficeRefreshToken issueFor(BackofficeUser backofficeUser) {
        BackofficeRefreshToken refreshToken = new BackofficeRefreshToken();
        refreshToken.setBackofficeUser(backofficeUser);
        return save(refreshToken);
    }

    // Checks the given refresh token is still valid (exists, not revoked,
    // not expired), then revokes it and issues a new one for the same
    // staff member - the old token can never be used again ("rotation").
    public Optional<BackofficeRefreshToken> rotate(String oldTokenValue) {
        Optional<BackofficeRefreshToken> existing = backofficeRefreshTokenRepo.findByToken(oldTokenValue);
        if (existing.isEmpty()) {
            return Optional.empty();
        }

        BackofficeRefreshToken oldToken = existing.get();
        if (oldToken.isRevoked() || oldToken.getExpiresAt().isBefore(Instant.now())) {
            return Optional.empty();
        }

        oldToken.setRevoked(true);
        backofficeRefreshTokenRepo.save(oldToken);

        BackofficeRefreshToken newToken = new BackofficeRefreshToken();
        newToken.setBackofficeUser(oldToken.getBackofficeUser());
        return Optional.of(save(newToken));
    }

    // Used when a backoffice account is locked out (password generated,
    // deactivated) so an already-issued refresh token can't keep it alive.
    @Transactional
    public void revokeAllForBackofficeUser(UUID backofficeUserUuid) {
        backofficeRefreshTokenRepo.revokeAllForBackofficeUser(backofficeUserUuid);
    }

    private BackofficeRefreshToken save(BackofficeRefreshToken refreshToken) {
        refreshToken.setToken(RefreshTokenUtil.generateTokenValue());
        refreshToken.setExpiresAt(Instant.now().plusMillis(refreshTokenExpirationMs));
        refreshToken.setRevoked(false);
        return backofficeRefreshTokenRepo.save(refreshToken);
    }
}

package com.ksr.crave_lab_backend.service;

import com.ksr.crave_lab_backend.model.BackofficeUser;
import com.ksr.crave_lab_backend.model.Customer;
import com.ksr.crave_lab_backend.model.RefreshToken;
import com.ksr.crave_lab_backend.repo.RefreshTokenRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.Optional;
import java.util.UUID;

// Creates and rotates refresh tokens (see PRD 3.3).
// Shared by both the customer side and the back office side - exactly one
// of customer / backofficeUser is set, depending on who logged in.
@Service
@RequiredArgsConstructor
public class RefreshTokenService {

    private static final SecureRandom RANDOM = new SecureRandom();

    private final RefreshTokenRepo refreshTokenRepo;

    @Value("${jwt.refresh-token-expiration}")
    private long refreshTokenExpirationMs;

    public RefreshToken issueForCustomer(Customer customer) {
        RefreshToken refreshToken = new RefreshToken();
        refreshToken.setCustomer(customer);
        return save(refreshToken);
    }

    public RefreshToken issueForBackofficeUser(BackofficeUser backofficeUser) {
        RefreshToken refreshToken = new RefreshToken();
        refreshToken.setBackofficeUser(backofficeUser);
        return save(refreshToken);
    }

    // Checks the given refresh token is still valid (exists, not revoked,
    // not expired), then revokes it and issues a new one for the same
    // owner - the old token can never be used again ("rotation").
    public Optional<RefreshToken> rotate(String oldTokenValue) {
        Optional<RefreshToken> existing = refreshTokenRepo.findByToken(oldTokenValue);
        if (existing.isEmpty()) {
            return Optional.empty();
        }

        RefreshToken oldToken = existing.get();
        if (oldToken.isRevoked() || oldToken.getExpiresAt().isBefore(Instant.now())) {
            return Optional.empty();
        }

        oldToken.setRevoked(true);
        refreshTokenRepo.save(oldToken);

        RefreshToken newToken = new RefreshToken();
        newToken.setCustomer(oldToken.getCustomer());
        newToken.setBackofficeUser(oldToken.getBackofficeUser());
        return Optional.of(save(newToken));
    }

    // Used when a backoffice account is locked out (password generated,
    // deactivated) so an already-issued refresh token can't keep it alive.
    @Transactional
    public void revokeAllForBackofficeUser(UUID backofficeUserUuid) {
        refreshTokenRepo.revokeAllForBackofficeUser(backofficeUserUuid);
    }

    private RefreshToken save(RefreshToken refreshToken) {
        refreshToken.setToken(generateTokenValue());
        refreshToken.setExpiresAt(Instant.now().plusMillis(refreshTokenExpirationMs));
        refreshToken.setRevoked(false);
        return refreshTokenRepo.save(refreshToken);
    }

    // A long random string - not a JWT, just a secret value stored in the
    // database so we can look it up, check it, and revoke it on rotation.
    private String generateTokenValue() {
        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
}

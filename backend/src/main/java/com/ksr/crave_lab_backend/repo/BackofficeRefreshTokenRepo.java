package com.ksr.crave_lab_backend.repo;

import com.ksr.crave_lab_backend.model.BackofficeRefreshToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;
import java.util.UUID;

public interface BackofficeRefreshTokenRepo extends JpaRepository<BackofficeRefreshToken, Long> {

    // Used when a client sends a refresh token to get a new access token.
    Optional<BackofficeRefreshToken> findByToken(String token);

    // Invalidates every refresh token a backoffice user already holds, so a
    // generated password / deactivation actually locks out existing sessions
    // instead of just blocking new logins.
    @Modifying
    @Query("UPDATE BackofficeRefreshToken r SET r.revoked = true WHERE r.backofficeUser.uuid = :uuid AND r.revoked = false")
    void revokeAllForBackofficeUser(UUID uuid);
}

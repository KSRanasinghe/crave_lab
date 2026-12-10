package com.ksr.crave_lab_backend.repo;

import com.ksr.crave_lab_backend.model.RefreshToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface RefreshTokenRepo extends JpaRepository<RefreshToken, Long> {

    // Used when a client sends a refresh token to get a new access token.
    Optional<RefreshToken> findByToken(String token);
}

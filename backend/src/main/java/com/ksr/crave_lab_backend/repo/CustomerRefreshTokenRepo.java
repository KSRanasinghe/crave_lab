package com.ksr.crave_lab_backend.repo;

import com.ksr.crave_lab_backend.model.CustomerRefreshToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CustomerRefreshTokenRepo extends JpaRepository<CustomerRefreshToken, Long> {

    // Used when a client sends a refresh token to get a new access token.
    Optional<CustomerRefreshToken> findByToken(String token);
}

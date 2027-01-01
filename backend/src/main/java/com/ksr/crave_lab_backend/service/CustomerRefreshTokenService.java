package com.ksr.crave_lab_backend.service;

import com.ksr.crave_lab_backend.model.Customer;
import com.ksr.crave_lab_backend.model.CustomerRefreshToken;
import com.ksr.crave_lab_backend.repo.CustomerRefreshTokenRepo;
import com.ksr.crave_lab_backend.util.RefreshTokenUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Optional;

// Creates and rotates a customer's refresh tokens (see PRD 3.3).
@Service
@RequiredArgsConstructor
public class CustomerRefreshTokenService {

    private final CustomerRefreshTokenRepo customerRefreshTokenRepo;

    @Value("${jwt.refresh-token-expiration}")
    private long refreshTokenExpirationMs;

    public CustomerRefreshToken issueFor(Customer customer) {
        CustomerRefreshToken refreshToken = new CustomerRefreshToken();
        refreshToken.setCustomer(customer);
        return save(refreshToken);
    }

    // Checks the given refresh token is still valid (exists, not revoked,
    // not expired), then revokes it and issues a new one for the same
    // customer - the old token can never be used again ("rotation").
    public Optional<CustomerRefreshToken> rotate(String oldTokenValue) {
        Optional<CustomerRefreshToken> existing = customerRefreshTokenRepo.findByToken(oldTokenValue);
        if (existing.isEmpty()) {
            return Optional.empty();
        }

        CustomerRefreshToken oldToken = existing.get();
        if (oldToken.isRevoked() || oldToken.getExpiresAt().isBefore(Instant.now())) {
            return Optional.empty();
        }

        oldToken.setRevoked(true);
        customerRefreshTokenRepo.save(oldToken);

        CustomerRefreshToken newToken = new CustomerRefreshToken();
        newToken.setCustomer(oldToken.getCustomer());
        return Optional.of(save(newToken));
    }

    // Does nothing when the token is not in the database.
    public void revoke(String tokenValue) {
        customerRefreshTokenRepo.findByToken(tokenValue).ifPresent(refreshToken -> {
            refreshToken.setRevoked(true);
            customerRefreshTokenRepo.save(refreshToken);
        });
    }

    private CustomerRefreshToken save(CustomerRefreshToken refreshToken) {
        refreshToken.setToken(RefreshTokenUtil.generateTokenValue());
        refreshToken.setExpiresAt(Instant.now().plusMillis(refreshTokenExpirationMs));
        refreshToken.setRevoked(false);
        return customerRefreshTokenRepo.save(refreshToken);
    }
}

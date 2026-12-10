package com.ksr.crave_lab_backend.repo;

import com.ksr.crave_lab_backend.model.MagicLinkToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface MagicLinkTokenRepo extends JpaRepository<MagicLinkToken, Long> {

    // Used when a customer clicks their login link - must not already be used.
    Optional<MagicLinkToken> findByTokenAndUsedFalse(String token);
}

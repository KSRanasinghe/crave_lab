package com.ksr.crave_lab_backend.repo;

import com.ksr.crave_lab_backend.model.BackofficeUser;
import com.ksr.crave_lab_backend.model.enums.BackofficeRole;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface BackofficeUserRepo extends JpaRepository<BackofficeUser, Long> {

    // Used for staff login.
    Optional<BackofficeUser> findByUsername(String username);

    // Used on startup to check if a Super Admin already exists before auto-seeding one.
    boolean existsByRole(BackofficeRole role);

    // Used when a request comes in with a staff user's public uuid (e.g. from a JWT).
    Optional<BackofficeUser> findByUuid(UUID uuid);
}

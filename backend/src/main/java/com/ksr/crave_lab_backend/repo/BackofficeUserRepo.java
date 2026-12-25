package com.ksr.crave_lab_backend.repo;

import com.ksr.crave_lab_backend.model.BackofficeUser;
import com.ksr.crave_lab_backend.model.enums.BackofficeRole;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface BackofficeUserRepo extends JpaRepository<BackofficeUser, Long> {

    // Used for staff login.
    Optional<BackofficeUser> findByUsername(String username);

    // Used on startup to check if a Super Admin already exists before auto-seeding one.
    boolean existsByRole(BackofficeRole role);

    // Used when a request comes in with a staff user's public uuid (e.g. from a JWT).
    Optional<BackofficeUser> findByUuid(UUID uuid);

    // Checked on every staff request, so a deactivated user or an old login is blocked right away.
    @Query("SELECT COUNT(u) > 0 FROM BackofficeUser u WHERE u.uuid = :uuid AND u.active = true AND u.tokenVersion = :tokenVersion")
    boolean isLoginValid(@Param("uuid") UUID uuid, @Param("tokenVersion") int tokenVersion);

    // Locked, so two Super Admins can't deactivate each other at the same moment.
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT u FROM BackofficeUser u WHERE u.role = SUPER_ADMIN AND u.active = true ORDER BY u.id")
    List<BackofficeUser> lockActiveSuperAdmins();
}

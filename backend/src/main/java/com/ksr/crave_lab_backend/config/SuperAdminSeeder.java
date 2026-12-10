package com.ksr.crave_lab_backend.config;

import com.ksr.crave_lab_backend.model.BackofficeUser;
import com.ksr.crave_lab_backend.model.enums.BackofficeRole;
import com.ksr.crave_lab_backend.repo.BackofficeUserRepo;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

// Runs once every time the app starts up.
// If no Super Admin exists yet, create one from the SUPERADMIN_USERNAME /
// SUPERADMIN_PASSWORD values in .env. If one already exists, do nothing.
// This means the real Super Admin account is never hardcoded or committed to git.
@Slf4j
@Component
public class SuperAdminSeeder implements ApplicationRunner {

    private final BackofficeUserRepo backofficeUserRepo;
    private final PasswordEncoder passwordEncoder;
    private final String superAdminUsername;
    private final String superAdminPassword;

    public SuperAdminSeeder(
            BackofficeUserRepo backofficeUserRepo,
            PasswordEncoder passwordEncoder,
            @Value("${app.superadmin.username}") String superAdminUsername,
            @Value("${app.superadmin.password}") String superAdminPassword
    ) {
        this.backofficeUserRepo = backofficeUserRepo;
        this.passwordEncoder = passwordEncoder;
        this.superAdminUsername = superAdminUsername;
        this.superAdminPassword = superAdminPassword;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (backofficeUserRepo.existsByRole(BackofficeRole.SUPER_ADMIN)) {
            log.info("Super Admin already exists - skipping auto-seed.");
            return;
        }

        BackofficeUser superAdmin = new BackofficeUser();
        superAdmin.setUsername(superAdminUsername);
        superAdmin.setPasswordHash(passwordEncoder.encode(superAdminPassword));
        superAdmin.setRole(BackofficeRole.SUPER_ADMIN);
        superAdmin.setActive(true);
        backofficeUserRepo.save(superAdmin);

        log.info("Super Admin account auto-created with username '{}'.", superAdminUsername);
    }
}

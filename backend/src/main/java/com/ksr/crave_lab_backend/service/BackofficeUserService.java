package com.ksr.crave_lab_backend.service;

import com.ksr.crave_lab_backend.dto.BackofficeUserResDto;
import com.ksr.crave_lab_backend.dto.CreateBackofficeUserReqDto;
import com.ksr.crave_lab_backend.dto.GeneratePasswordResDto;
import com.ksr.crave_lab_backend.dto.UpdateOwnCredentialsReqDto;
import com.ksr.crave_lab_backend.exception.CannotModifySelfException;
import com.ksr.crave_lab_backend.exception.DuplicateUsernameException;
import com.ksr.crave_lab_backend.exception.ResourceNotFoundException;
import com.ksr.crave_lab_backend.exception.WrongPasswordException;
import com.ksr.crave_lab_backend.model.BackofficeUser;
import com.ksr.crave_lab_backend.model.enums.BackofficeRole;
import com.ksr.crave_lab_backend.repo.BackofficeUserRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.List;
import java.util.UUID;

// Super Admin managing backoffice login accounts (see PRD 5.1).
@Service
@RequiredArgsConstructor
public class BackofficeUserService {

    // Excludes visually-confusable characters (0/O, 1/I/l) since this is
    // meant to be read out or typed by hand, like a generated password should be.
    private static final String PASSWORD_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
    private static final int GENERATED_PASSWORD_LENGTH = 12;
    private static final SecureRandom RANDOM = new SecureRandom();

    private final BackofficeUserRepo backofficeUserRepo;
    private final PasswordEncoder passwordEncoder;
    private final ActivityLogService activityLogService;
    private final BackofficeRefreshTokenService backofficeRefreshTokenService;

    public BackofficeUserResDto createUser(CreateBackofficeUserReqDto request, UUID currentUserUuid) {
        if (backofficeUserRepo.findByUsername(request.getUsername()).isPresent()) {
            throw new DuplicateUsernameException(request.getUsername());
        }

        BackofficeUser user = BackofficeUser.builder()
                .username(request.getUsername())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(request.getRole())
                .build();
        backofficeUserRepo.save(user);
        activityLogService.log(currentUserUuid, "Created staff user " + user.getUsername() + " (" + user.getRole() + ")");

        return toResDto(user);
    }

    public List<BackofficeUserResDto> listUsers() {
        return backofficeUserRepo.findAll().stream()
                .map(this::toResDto)
                .toList();
    }

    // Deactivating (not deleting) a staff account keeps their history
    // intact (refresh tokens, activity log, past orders) while stopping
    // them from logging in. A Super Admin can never deactivate themselves or
    // the last other one, so there's no way to lock everyone out.
    @Transactional
    public BackofficeUserResDto deactivateUser(UUID targetUuid, UUID currentUserUuid) {
        return setActive(targetUuid, currentUserUuid, false);
    }

    @Transactional
    public BackofficeUserResDto reactivateUser(UUID targetUuid, UUID currentUserUuid) {
        return setActive(targetUuid, currentUserUuid, true);
    }

    private BackofficeUserResDto setActive(UUID targetUuid, UUID currentUserUuid, boolean active) {
        if (targetUuid.equals(currentUserUuid)) {
            throw new CannotModifySelfException("You cannot deactivate or reactivate your own account");
        }

        BackofficeUser user = backofficeUserRepo.findByUuid(targetUuid)
                .orElseThrow(() -> new ResourceNotFoundException("Staff user not found"));

        if (!active && user.getRole() == BackofficeRole.SUPER_ADMIN && user.isActive()
                && backofficeUserRepo.lockActiveSuperAdmins().size() < 2) {
            throw new CannotModifySelfException("At least one Super Admin must stay active");
        }

        user.setActive(active);
        backofficeUserRepo.save(user);
        if (!active) {
            endAllLogins(user);
        }
        activityLogService.log(currentUserUuid, (active ? "Reactivated" : "Deactivated") + " staff user " + user.getUsername());

        return toResDto(user);
    }

    // Generates a brand new password for a staff account that's locked out
    // (e.g. forgot their password) and returns it once, in the clear, so the
    // Super Admin can hand it to that staff member - only its hash is kept
    // after this. Mirrors the self-service /me flow but for someone else's
    // account, so it's blocked for your own (use /me for that instead).
    @Transactional
    public GeneratePasswordResDto generateNewPassword(UUID targetUuid, UUID currentUserUuid) {
        if (targetUuid.equals(currentUserUuid)) {
            throw new CannotModifySelfException("Use your own account settings to change your own password");
        }

        BackofficeUser user = backofficeUserRepo.findByUuid(targetUuid)
                .orElseThrow(() -> new ResourceNotFoundException("Staff user not found"));

        String newPassword = generatePassword();
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        endAllLogins(user);
        activityLogService.log(currentUserUuid, "Generated a new password for staff user " + user.getUsername());

        return GeneratePasswordResDto.builder()
                .username(user.getUsername())
                .newPassword(newPassword)
                .build();
    }

    private String generatePassword() {
        StringBuilder password = new StringBuilder(GENERATED_PASSWORD_LENGTH);
        for (int i = 0; i < GENERATED_PASSWORD_LENGTH; i++) {
            password.append(PASSWORD_CHARS.charAt(RANDOM.nextInt(PASSWORD_CHARS.length())));
        }
        return password.toString();
    }

    // A Super Admin changing their own username/password (see PRD 3.2).
    // newUsername is optional - leave it blank to only change the password.
    @Transactional
    public BackofficeUserResDto updateOwnCredentials(UUID currentUserUuid, UpdateOwnCredentialsReqDto request) {
        BackofficeUser user = backofficeUserRepo.findByUuid(currentUserUuid)
                .orElseThrow(() -> new ResourceNotFoundException("Staff user not found"));

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPasswordHash())) {
            throw new WrongPasswordException();
        }

        if (request.getNewUsername() != null && !request.getNewUsername().isBlank()
                && !request.getNewUsername().equals(user.getUsername())) {
            if (backofficeUserRepo.findByUsername(request.getNewUsername()).isPresent()) {
                throw new DuplicateUsernameException(request.getNewUsername());
            }
            user.setUsername(request.getNewUsername());
        }

        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        // Log out every device that used the old password.
        endAllLogins(user);
        activityLogService.log(currentUserUuid, "Updated own credentials");

        return toResDto(user);
    }

    // Logs the user out on every device right away.
    private void endAllLogins(BackofficeUser user) {
        user.setTokenVersion(user.getTokenVersion() + 1);
        backofficeUserRepo.save(user);
        backofficeRefreshTokenService.revokeAllForBackofficeUser(user.getUuid());
    }

    private BackofficeUserResDto toResDto(BackofficeUser user) {
        return BackofficeUserResDto.builder()
                .uuid(user.getUuid())
                .username(user.getUsername())
                .role(user.getRole())
                .active(user.isActive())
                .build();
    }
}

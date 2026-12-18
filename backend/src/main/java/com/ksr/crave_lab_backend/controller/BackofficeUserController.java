package com.ksr.crave_lab_backend.controller;

import com.ksr.crave_lab_backend.dto.BackofficeUserResDto;
import com.ksr.crave_lab_backend.dto.CreateBackofficeUserReqDto;
import com.ksr.crave_lab_backend.dto.GeneratePasswordResDto;
import com.ksr.crave_lab_backend.dto.UpdateOwnCredentialsReqDto;
import com.ksr.crave_lab_backend.service.BackofficeUserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

// Only a Super Admin can add staff users or see the staff list (see PRD 5.1).
@RestController
@RequestMapping("/api/backoffice/users")
@RequiredArgsConstructor
@PreAuthorize("hasRole('SUPER_ADMIN')")
public class BackofficeUserController {

    private final BackofficeUserService backofficeUserService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BackofficeUserResDto createUser(@Valid @RequestBody CreateBackofficeUserReqDto request, Authentication authentication) {
        return backofficeUserService.createUser(request, currentUserUuid(authentication));
    }

    @GetMapping
    public List<BackofficeUserResDto> listUsers() {
        return backofficeUserService.listUsers();
    }

    @PatchMapping("/{uuid}/deactivate")
    public BackofficeUserResDto deactivateUser(@PathVariable UUID uuid, Authentication authentication) {
        return backofficeUserService.deactivateUser(uuid, currentUserUuid(authentication));
    }

    @PatchMapping("/{uuid}/reactivate")
    public BackofficeUserResDto reactivateUser(@PathVariable UUID uuid, Authentication authentication) {
        return backofficeUserService.reactivateUser(uuid, currentUserUuid(authentication));
    }

    @PatchMapping("/{uuid}/generate-password")
    public GeneratePasswordResDto generateNewPassword(@PathVariable UUID uuid, Authentication authentication) {
        return backofficeUserService.generateNewPassword(uuid, currentUserUuid(authentication));
    }

    @PatchMapping("/me")
    public BackofficeUserResDto updateOwnCredentials(
            @Valid @RequestBody UpdateOwnCredentialsReqDto request,
            Authentication authentication
    ) {
        return backofficeUserService.updateOwnCredentials(currentUserUuid(authentication), request);
    }

    // The JWT's subject (set in JwtAuthenticationFilter) is the logged-in user's public uuid.
    private UUID currentUserUuid(Authentication authentication) {
        return UUID.fromString(authentication.getName());
    }
}

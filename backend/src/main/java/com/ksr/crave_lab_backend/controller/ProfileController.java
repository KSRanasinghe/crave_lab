package com.ksr.crave_lab_backend.controller;

import com.ksr.crave_lab_backend.dto.ProfileResDto;
import com.ksr.crave_lab_backend.dto.UpdateProfileReqDto;
import com.ksr.crave_lab_backend.service.ProfileService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

// A logged-in customer's own profile (see PRD 4.2).
@RestController
@RequestMapping("/api/customer/profile")
@RequiredArgsConstructor
public class ProfileController {

    private final ProfileService profileService;

    @GetMapping
    public ProfileResDto getProfile(Authentication authentication) {
        return profileService.getProfile(customerUuid(authentication));
    }

    @PutMapping
    public ProfileResDto updateProfile(@Valid @RequestBody UpdateProfileReqDto request, Authentication authentication) {
        return profileService.updateProfile(customerUuid(authentication), request);
    }

    // The name is the customer's uuid, taken from their login token.
    private UUID customerUuid(Authentication authentication) {
        return UUID.fromString(authentication.getName());
    }
}

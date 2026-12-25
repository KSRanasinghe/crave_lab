package com.ksr.crave_lab_backend.controller;

import com.ksr.crave_lab_backend.dto.RestaurantSettingsResDto;
import com.ksr.crave_lab_backend.dto.UpdateRestaurantSettingsReqDto;
import com.ksr.crave_lab_backend.service.RestaurantSettingsService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

// Only a Super Admin can view or change restaurant-wide settings (see PRD 5.1).
@RestController
@RequestMapping("/api/backoffice/settings")
@RequiredArgsConstructor
@PreAuthorize("hasRole('SUPER_ADMIN')")
public class RestaurantSettingsController {

    private final RestaurantSettingsService restaurantSettingsService;

    @GetMapping
    public RestaurantSettingsResDto getSettings() {
        return restaurantSettingsService.getSettings();
    }

    @PutMapping
    public RestaurantSettingsResDto updateSettings(@Valid @RequestBody UpdateRestaurantSettingsReqDto request, Authentication authentication) {
        return restaurantSettingsService.updateSettings(request, currentUserUuid(authentication));
    }

    // The JWT's subject (set in JwtAuthenticationFilter) is the logged-in user's public uuid.
    private UUID currentUserUuid(Authentication authentication) {
        return UUID.fromString(authentication.getName());
    }
}

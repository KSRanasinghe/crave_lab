package com.ksr.crave_lab_backend.controller;

import com.ksr.crave_lab_backend.dto.ComboOfferReqDto;
import com.ksr.crave_lab_backend.dto.ComboOfferResDto;
import com.ksr.crave_lab_backend.service.ComboOfferService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

// Only a Super Admin can manage combo offers (see PRD 5.1).
@RestController
@RequestMapping("/api/backoffice/combo-offers")
@RequiredArgsConstructor
@PreAuthorize("hasRole('SUPER_ADMIN')")
public class ComboOfferController {

    private final ComboOfferService comboOfferService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ComboOfferResDto createComboOffer(@Valid @RequestBody ComboOfferReqDto request, Authentication authentication) {
        return comboOfferService.createComboOffer(request, currentUserUuid(authentication));
    }

    // Cashier also needs this list, to add combo offers to a walk-in order (see PRD 5.2).
    @GetMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'CASHIER')")
    public List<ComboOfferResDto> listComboOffers() {
        return comboOfferService.listComboOffers();
    }

    @PutMapping("/{uuid}")
    public ComboOfferResDto updateComboOffer(@PathVariable UUID uuid, @Valid @RequestBody ComboOfferReqDto request, Authentication authentication) {
        return comboOfferService.updateComboOffer(uuid, request, currentUserUuid(authentication));
    }

    @PatchMapping("/{uuid}/deactivate")
    public ComboOfferResDto deactivateComboOffer(@PathVariable UUID uuid, Authentication authentication) {
        return comboOfferService.deactivateComboOffer(uuid, currentUserUuid(authentication));
    }

    @PatchMapping("/{uuid}/reactivate")
    public ComboOfferResDto reactivateComboOffer(@PathVariable UUID uuid, Authentication authentication) {
        return comboOfferService.reactivateComboOffer(uuid, currentUserUuid(authentication));
    }

    // The JWT's subject (set in JwtAuthenticationFilter) is the logged-in user's public uuid.
    private UUID currentUserUuid(Authentication authentication) {
        return UUID.fromString(authentication.getName());
    }
}

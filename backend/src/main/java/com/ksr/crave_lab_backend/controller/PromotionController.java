package com.ksr.crave_lab_backend.controller;

import com.ksr.crave_lab_backend.dto.PromotionReqDto;
import com.ksr.crave_lab_backend.dto.PromotionResDto;
import com.ksr.crave_lab_backend.service.PromotionService;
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

// Only a Super Admin can manage daily promotions (see PRD 5.1).
@RestController
@RequestMapping("/api/backoffice/promotions")
@RequiredArgsConstructor
@PreAuthorize("hasRole('SUPER_ADMIN')")
public class PromotionController {

    private final PromotionService promotionService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PromotionResDto createPromotion(@Valid @RequestBody PromotionReqDto request, Authentication authentication) {
        return promotionService.createPromotion(request, currentUserUuid(authentication));
    }

    @GetMapping
    public List<PromotionResDto> listPromotions() {
        return promotionService.listPromotions();
    }

    @PutMapping("/{uuid}")
    public PromotionResDto updatePromotion(@PathVariable UUID uuid, @Valid @RequestBody PromotionReqDto request, Authentication authentication) {
        return promotionService.updatePromotion(uuid, request, currentUserUuid(authentication));
    }

    @PatchMapping("/{uuid}/deactivate")
    public PromotionResDto deactivatePromotion(@PathVariable UUID uuid, Authentication authentication) {
        return promotionService.deactivatePromotion(uuid, currentUserUuid(authentication));
    }

    @PatchMapping("/{uuid}/reactivate")
    public PromotionResDto reactivatePromotion(@PathVariable UUID uuid, Authentication authentication) {
        return promotionService.reactivatePromotion(uuid, currentUserUuid(authentication));
    }

    // The JWT's subject (set in JwtAuthenticationFilter) is the logged-in user's public uuid.
    private UUID currentUserUuid(Authentication authentication) {
        return UUID.fromString(authentication.getName());
    }
}

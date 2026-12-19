package com.ksr.crave_lab_backend.controller;

import com.ksr.crave_lab_backend.dto.MenuItemReqDto;
import com.ksr.crave_lab_backend.dto.MenuItemResDto;
import com.ksr.crave_lab_backend.service.MenuItemService;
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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

// Only a Super Admin can manage menu items (see PRD 5.1).
@RestController
@RequestMapping("/api/backoffice/menu-items")
@RequiredArgsConstructor
@PreAuthorize("hasRole('SUPER_ADMIN')")
public class MenuItemController {

    private final MenuItemService menuItemService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public MenuItemResDto createMenuItem(@Valid @RequestBody MenuItemReqDto request, Authentication authentication) {
        return menuItemService.createMenuItem(request, currentUserUuid(authentication));
    }

    // Kitchen also needs to see the list, to know what to mark out of stock.
    @GetMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'KITCHEN')")
    public List<MenuItemResDto> listMenuItems(@RequestParam(required = false) UUID categoryUuid) {
        return menuItemService.listMenuItems(categoryUuid);
    }

    @PutMapping("/{uuid}")
    public MenuItemResDto updateMenuItem(@PathVariable UUID uuid, @Valid @RequestBody MenuItemReqDto request, Authentication authentication) {
        return menuItemService.updateMenuItem(uuid, request, currentUserUuid(authentication));
    }

    @PatchMapping("/{uuid}/deactivate")
    public MenuItemResDto deactivateMenuItem(@PathVariable UUID uuid, Authentication authentication) {
        return menuItemService.deactivateMenuItem(uuid, currentUserUuid(authentication));
    }

    @PatchMapping("/{uuid}/reactivate")
    public MenuItemResDto reactivateMenuItem(@PathVariable UUID uuid, Authentication authentication) {
        return menuItemService.reactivateMenuItem(uuid, currentUserUuid(authentication));
    }

    // Kitchen's job (see PRD 5.3), not Super Admin's - overrides the
    // class-level role for just these two endpoints.
    @PatchMapping("/{uuid}/out-of-stock")
    @PreAuthorize("hasRole('KITCHEN')")
    public MenuItemResDto setOutOfStock(@PathVariable UUID uuid, Authentication authentication) {
        return menuItemService.setOutOfStock(uuid, currentUserUuid(authentication));
    }

    @PatchMapping("/{uuid}/back-in-stock")
    @PreAuthorize("hasRole('KITCHEN')")
    public MenuItemResDto setBackInStock(@PathVariable UUID uuid, Authentication authentication) {
        return menuItemService.setBackInStock(uuid, currentUserUuid(authentication));
    }

    // The JWT's subject (set in JwtAuthenticationFilter) is the logged-in user's public uuid.
    private UUID currentUserUuid(Authentication authentication) {
        return UUID.fromString(authentication.getName());
    }
}

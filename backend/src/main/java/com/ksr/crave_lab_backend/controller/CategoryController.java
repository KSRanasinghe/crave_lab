package com.ksr.crave_lab_backend.controller;

import com.ksr.crave_lab_backend.dto.CategoryReqDto;
import com.ksr.crave_lab_backend.dto.CategoryResDto;
import com.ksr.crave_lab_backend.service.CategoryService;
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

// Only a Super Admin can manage menu categories (see PRD 5.1).
@RestController
@RequestMapping("/api/backoffice/categories")
@RequiredArgsConstructor
@PreAuthorize("hasRole('SUPER_ADMIN')")
public class CategoryController {

    private final CategoryService categoryService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CategoryResDto createCategory(@Valid @RequestBody CategoryReqDto request, Authentication authentication) {
        return categoryService.createCategory(request, currentUserUuid(authentication));
    }

    @GetMapping
    public List<CategoryResDto> listCategories() {
        return categoryService.listCategories();
    }

    @PutMapping("/{uuid}")
    public CategoryResDto updateCategory(@PathVariable UUID uuid, @Valid @RequestBody CategoryReqDto request, Authentication authentication) {
        return categoryService.updateCategory(uuid, request, currentUserUuid(authentication));
    }

    @PatchMapping("/{uuid}/deactivate")
    public CategoryResDto deactivateCategory(@PathVariable UUID uuid, Authentication authentication) {
        return categoryService.deactivateCategory(uuid, currentUserUuid(authentication));
    }

    @PatchMapping("/{uuid}/reactivate")
    public CategoryResDto reactivateCategory(@PathVariable UUID uuid, Authentication authentication) {
        return categoryService.reactivateCategory(uuid, currentUserUuid(authentication));
    }

    // The JWT's subject (set in JwtAuthenticationFilter) is the logged-in user's public uuid.
    private UUID currentUserUuid(Authentication authentication) {
        return UUID.fromString(authentication.getName());
    }
}

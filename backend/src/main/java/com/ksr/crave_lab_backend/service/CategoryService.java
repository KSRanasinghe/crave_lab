package com.ksr.crave_lab_backend.service;

import com.ksr.crave_lab_backend.dto.CategoryReqDto;
import com.ksr.crave_lab_backend.dto.CategoryResDto;
import com.ksr.crave_lab_backend.exception.ResourceNotFoundException;
import com.ksr.crave_lab_backend.model.Category;
import com.ksr.crave_lab_backend.repo.CategoryRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

// Super Admin managing menu categories (see PRD 5.1).
@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepo categoryRepo;

    public CategoryResDto createCategory(CategoryReqDto request) {
        Category category = Category.builder()
                .name(request.getName())
                .displayOrder(request.getDisplayOrder())
                .build();
        categoryRepo.save(category);

        return toResDto(category);
    }

    public List<CategoryResDto> listCategories() {
        return categoryRepo.findAll().stream()
                .map(this::toResDto)
                .toList();
    }

    public CategoryResDto updateCategory(UUID uuid, CategoryReqDto request) {
        Category category = findByUuid(uuid);

        category.setName(request.getName());
        category.setDisplayOrder(request.getDisplayOrder());
        categoryRepo.save(category);

        return toResDto(category);
    }

    // Deactivating (not deleting) a category keeps the menu items under it
    // intact - it just stops showing up to customers.
    public CategoryResDto deactivateCategory(UUID uuid) {
        return setActive(uuid, false);
    }

    public CategoryResDto reactivateCategory(UUID uuid) {
        return setActive(uuid, true);
    }

    private CategoryResDto setActive(UUID uuid, boolean active) {
        Category category = findByUuid(uuid);
        category.setActive(active);
        categoryRepo.save(category);

        return toResDto(category);
    }

    private Category findByUuid(UUID uuid) {
        return categoryRepo.findByUuid(uuid)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
    }

    private CategoryResDto toResDto(Category category) {
        return CategoryResDto.builder()
                .uuid(category.getUuid())
                .name(category.getName())
                .displayOrder(category.getDisplayOrder())
                .active(category.isActive())
                .build();
    }
}

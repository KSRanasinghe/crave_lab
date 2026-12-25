package com.ksr.crave_lab_backend.service;

import com.ksr.crave_lab_backend.dto.CategoryReqDto;
import com.ksr.crave_lab_backend.dto.CategoryResDto;
import com.ksr.crave_lab_backend.exception.InvalidCatalogOperationException;
import com.ksr.crave_lab_backend.exception.ResourceNotFoundException;
import com.ksr.crave_lab_backend.model.Category;
import com.ksr.crave_lab_backend.repo.CategoryRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

// Super Admin managing menu categories (see PRD 5.1).
@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepo categoryRepo;
    private final ActivityLogService activityLogService;

    public CategoryResDto createCategory(CategoryReqDto request, UUID currentUserUuid) {
        checkNameIsFree(request.getName().trim(), null);
        Category category = Category.builder()
                .name(request.getName().trim())
                .displayOrder(request.getDisplayOrder())
                .build();
        categoryRepo.save(category);
        activityLogService.log(currentUserUuid, "Created category " + category.getName());

        return toResDto(category);
    }

    public List<CategoryResDto> listCategories() {
        return categoryRepo.findAll(Sort.by("displayOrder", "id")).stream()
                .map(this::toResDto)
                .toList();
    }

    public CategoryResDto updateCategory(UUID uuid, CategoryReqDto request, UUID currentUserUuid) {
        Category category = findByUuid(uuid);

        checkNameIsFree(request.getName().trim(), uuid);
        category.setName(request.getName().trim());
        category.setDisplayOrder(request.getDisplayOrder());
        categoryRepo.save(category);
        activityLogService.log(currentUserUuid, "Updated category " + category.getName());

        return toResDto(category);
    }

    // Deactivating (not deleting) a category keeps the menu items under it
    // intact - it just stops showing up to customers.
    public CategoryResDto deactivateCategory(UUID uuid, UUID currentUserUuid) {
        return setActive(uuid, false, currentUserUuid);
    }

    public CategoryResDto reactivateCategory(UUID uuid, UUID currentUserUuid) {
        return setActive(uuid, true, currentUserUuid);
    }

    private CategoryResDto setActive(UUID uuid, boolean active, UUID currentUserUuid) {
        Category category = findByUuid(uuid);
        category.setActive(active);
        categoryRepo.save(category);
        activityLogService.log(currentUserUuid, (active ? "Reactivated" : "Deactivated") + " category " + category.getName());

        return toResDto(category);
    }

    // ownUuid is the category being edited, or null for a new one.
    private void checkNameIsFree(String name, UUID ownUuid) {
        boolean taken = categoryRepo.findByNameIgnoreCase(name).stream()
                .anyMatch(category -> !category.getUuid().equals(ownUuid));
        if (taken) {
            throw new InvalidCatalogOperationException("There is already a category called \"" + name + "\"");
        }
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

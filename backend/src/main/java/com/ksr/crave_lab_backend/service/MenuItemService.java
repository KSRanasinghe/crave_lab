package com.ksr.crave_lab_backend.service;

import com.ksr.crave_lab_backend.dto.MenuItemReqDto;
import com.ksr.crave_lab_backend.dto.MenuItemResDto;
import com.ksr.crave_lab_backend.exception.ResourceNotFoundException;
import com.ksr.crave_lab_backend.model.Category;
import com.ksr.crave_lab_backend.model.MenuItem;
import com.ksr.crave_lab_backend.repo.CategoryRepo;
import com.ksr.crave_lab_backend.repo.MenuItemRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

// Super Admin managing menu items - dishes/drinks (see PRD 5.1).
@Service
@RequiredArgsConstructor
public class MenuItemService {

    private final MenuItemRepo menuItemRepo;
    private final CategoryRepo categoryRepo;
    private final ActivityLogService activityLogService;

    public MenuItemResDto createMenuItem(MenuItemReqDto request, UUID currentUserUuid) {
        Category category = findCategoryByUuid(request.getCategoryUuid());

        MenuItem menuItem = MenuItem.builder()
                .category(category)
                .name(request.getName())
                .description(request.getDescription())
                .price(request.getPrice())
                .imageUrl(request.getImageUrl())
                .build();
        menuItemRepo.save(menuItem);
        activityLogService.log(currentUserUuid, "Created menu item " + menuItem.getName());

        return toResDto(menuItem);
    }

    public List<MenuItemResDto> listMenuItems(UUID categoryUuid) {
        List<MenuItem> menuItems = categoryUuid == null
                ? menuItemRepo.findAll()
                : menuItemRepo.findByCategoryId(findCategoryByUuid(categoryUuid).getId());

        return menuItems.stream()
                .map(this::toResDto)
                .toList();
    }

    public MenuItemResDto updateMenuItem(UUID uuid, MenuItemReqDto request, UUID currentUserUuid) {
        MenuItem menuItem = findByUuid(uuid);
        Category category = findCategoryByUuid(request.getCategoryUuid());

        menuItem.setCategory(category);
        menuItem.setName(request.getName());
        menuItem.setDescription(request.getDescription());
        menuItem.setPrice(request.getPrice());
        menuItem.setImageUrl(request.getImageUrl());
        menuItemRepo.save(menuItem);
        activityLogService.log(currentUserUuid, "Updated menu item " + menuItem.getName());

        return toResDto(menuItem);
    }

    // Deactivating (not deleting) a menu item keeps past orders that
    // reference it intact - it just stops showing up to customers.
    public MenuItemResDto deactivateMenuItem(UUID uuid, UUID currentUserUuid) {
        return setActive(uuid, false, currentUserUuid);
    }

    public MenuItemResDto reactivateMenuItem(UUID uuid, UUID currentUserUuid) {
        return setActive(uuid, true, currentUserUuid);
    }

    // Kitchen marking an item temporarily unavailable
    public MenuItemResDto setOutOfStock(UUID uuid, UUID currentUserUuid) {
        return setInStock(uuid, false, currentUserUuid);
    }

    public MenuItemResDto setBackInStock(UUID uuid, UUID currentUserUuid) {
        return setInStock(uuid, true, currentUserUuid);
    }

    private MenuItemResDto setInStock(UUID uuid, boolean inStock, UUID currentUserUuid) {
        MenuItem menuItem = findByUuid(uuid);
        menuItem.setInStock(inStock);
        menuItemRepo.save(menuItem);
        activityLogService.log(currentUserUuid, (inStock ? "Marked back in stock: " : "Marked out of stock: ") + menuItem.getName());

        return toResDto(menuItem);
    }

    private MenuItemResDto setActive(UUID uuid, boolean active, UUID currentUserUuid) {
        MenuItem menuItem = findByUuid(uuid);
        menuItem.setActive(active);
        menuItemRepo.save(menuItem);
        activityLogService.log(currentUserUuid, (active ? "Reactivated" : "Deactivated") + " menu item " + menuItem.getName());

        return toResDto(menuItem);
    }

    private MenuItem findByUuid(UUID uuid) {
        return menuItemRepo.findByUuid(uuid)
                .orElseThrow(() -> new ResourceNotFoundException("Menu item not found"));
    }

    private Category findCategoryByUuid(UUID uuid) {
        return categoryRepo.findByUuid(uuid)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
    }

    private MenuItemResDto toResDto(MenuItem menuItem) {
        return MenuItemResDto.builder()
                .uuid(menuItem.getUuid())
                .categoryUuid(menuItem.getCategory().getUuid())
                .categoryName(menuItem.getCategory().getName())
                .name(menuItem.getName())
                .description(menuItem.getDescription())
                .price(menuItem.getPrice())
                .imageUrl(menuItem.getImageUrl())
                .inStock(menuItem.isInStock())
                .active(menuItem.isActive())
                .build();
    }
}

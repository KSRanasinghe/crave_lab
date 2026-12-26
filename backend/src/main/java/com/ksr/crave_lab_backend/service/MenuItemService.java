package com.ksr.crave_lab_backend.service;

import com.ksr.crave_lab_backend.dto.DeactivateMenuItemResDto;
import com.ksr.crave_lab_backend.dto.MenuItemReqDto;
import com.ksr.crave_lab_backend.dto.MenuItemResDto;
import com.ksr.crave_lab_backend.dto.MenuItemVariantResDto;
import com.ksr.crave_lab_backend.exception.InvalidCatalogOperationException;
import com.ksr.crave_lab_backend.exception.ResourceNotFoundException;
import com.ksr.crave_lab_backend.model.Category;
import com.ksr.crave_lab_backend.model.ComboOffer;
import com.ksr.crave_lab_backend.model.ComboOfferItem;
import com.ksr.crave_lab_backend.model.MenuItem;
import com.ksr.crave_lab_backend.model.MenuItemVariant;
import com.ksr.crave_lab_backend.model.enums.PortionType;
import com.ksr.crave_lab_backend.repo.CategoryRepo;
import com.ksr.crave_lab_backend.repo.ComboOfferItemRepo;
import com.ksr.crave_lab_backend.repo.MenuItemRepo;
import com.ksr.crave_lab_backend.repo.MenuItemVariantRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

// Super Admin managing menu items - dishes/drinks (see PRD 5.1).
@Service
@RequiredArgsConstructor
public class MenuItemService {

    private final MenuItemRepo menuItemRepo;
    private final MenuItemVariantRepo menuItemVariantRepo;
    private final ComboOfferItemRepo comboOfferItemRepo;
    private final CategoryRepo categoryRepo;
    private final ActivityLogService activityLogService;
    // Category order first, then the order the items were added.
    private static final Sort MENU_ORDER = Sort.by("category.displayOrder", "category.id", "id");

    @Transactional
    public MenuItemResDto createMenuItem(MenuItemReqDto request, UUID currentUserUuid) {
        validatePrices(request);
        Category category = findCategoryByUuid(request.getCategoryUuid());

        MenuItem menuItem = MenuItem.builder()
                .category(category)
                .name(request.getName())
                .description(request.getDescription())
                .imageUrl(request.getImageUrl())
                .build();
        menuItemRepo.save(menuItem);

        List<MenuItemVariant> variants = buildVariants(menuItem, request);
        menuItemVariantRepo.saveAll(variants);
        activityLogService.log(currentUserUuid, "Created menu item " + menuItem.getName());

        return toResDto(menuItem, variants);
    }

    public List<MenuItemResDto> listMenuItems(UUID categoryUuid) {

        List<MenuItem> menuItems = categoryUuid == null
                ? menuItemRepo.findAll(MENU_ORDER)
                : menuItemRepo.findByCategoryId(findCategoryByUuid(categoryUuid).getId(), MENU_ORDER);

        return menuItems.stream()
                .map(menuItem -> toResDto(menuItem, menuItemVariantRepo.findByItemIdOrderById(menuItem.getId())))
                .toList();
    }

    // The menu customers see.
    public List<MenuItemResDto> listActiveMenuItems() {
        return menuItemRepo.findAllActive(MENU_ORDER).stream()
                .map(menuItem -> toResDto(menuItem, menuItemVariantRepo.findByItemIdOrderById(menuItem.getId())))
                .toList();
    }

    // Supports changing prices, and adding a Large portion to a
    // single-portion item - but not removing a portion once it exists,
    // since past orders may already reference that variant.
    @Transactional
    public MenuItemResDto updateMenuItem(UUID uuid, MenuItemReqDto request, UUID currentUserUuid) {
        validatePrices(request);
        MenuItem menuItem = findByUuid(uuid);
        Category category = findCategoryByUuid(request.getCategoryUuid());
        List<MenuItemVariant> variants = menuItemVariantRepo.findByItemIdOrderById(menuItem.getId());

        menuItem.setCategory(category);
        menuItem.setName(request.getName());
        menuItem.setDescription(request.getDescription());
        menuItem.setImageUrl(request.getImageUrl());
        menuItemRepo.save(menuItem);

        variants = updateVariants(menuItem, variants, request);
        activityLogService.log(currentUserUuid, "Updated menu item " + menuItem.getName());

        return toResDto(menuItem, variants);
    }

    // Deactivating (not deleting) a menu item keeps past orders that
    // reference it intact - it just stops showing up to customers. Any
    // active combo offer built from this item is deactivated too, since
    // it can no longer be sold as advertised (see PRD 5.1).
    @Transactional
    public DeactivateMenuItemResDto deactivateMenuItem(UUID uuid, UUID currentUserUuid) {
        MenuItem menuItem = findByUuid(uuid);
        menuItem.setActive(false);
        menuItemRepo.save(menuItem);
        activityLogService.log(currentUserUuid, "Deactivated menu item " + menuItem.getName());

        Set<ComboOffer> affectedComboOffers = comboOfferItemRepo.findByMenuItemVariant_Item_Id(menuItem.getId()).stream()
                .map(ComboOfferItem::getComboOffer)
                .filter(ComboOffer::isActive)
                .collect(Collectors.toSet());
        affectedComboOffers.forEach(comboOffer -> comboOffer.setActive(false));

        if (!affectedComboOffers.isEmpty()) {
            activityLogService.log(currentUserUuid, "Also deactivated " + affectedComboOffers.size()
                    + " combo offer(s) because they included " + menuItem.getName());
        }

        return DeactivateMenuItemResDto.builder()
                .item(toResDto(menuItem, menuItemVariantRepo.findByItemIdOrderById(menuItem.getId())))
                .deactivatedComboOfferCount(affectedComboOffers.size())
                .build();
    }

    public MenuItemResDto reactivateMenuItem(UUID uuid, UUID currentUserUuid) {
        MenuItem menuItem = findByUuid(uuid);
        menuItem.setActive(true);
        menuItemRepo.save(menuItem);
        activityLogService.log(currentUserUuid, "Reactivated menu item " + menuItem.getName());

        return toResDto(menuItem, menuItemVariantRepo.findByItemIdOrderById(menuItem.getId()));
    }

    private void validatePrices(MenuItemReqDto request) {
        if (request.isHasMultiplePortions()) {
            if (request.getNormalPrice() == null || request.getLargePrice() == null) {
                throw new InvalidCatalogOperationException("Normal and Large prices are both required when the item has multiple portions");
            }
        } else if (request.getPrice() == null) {
            throw new InvalidCatalogOperationException("Price is required");
        }
    }

    private List<MenuItemVariant> buildVariants(MenuItem menuItem, MenuItemReqDto request) {
        if (request.isHasMultiplePortions()) {
            return List.of(
                    MenuItemVariant.builder().item(menuItem).portionType(PortionType.NORMAL)
                            .price(request.getNormalPrice()).isDefault(false).build(),
                    MenuItemVariant.builder().item(menuItem).portionType(PortionType.LARGE)
                            .price(request.getLargePrice()).isDefault(true).build()
            );
        }
        return List.of(
                MenuItemVariant.builder().item(menuItem).portionType(PortionType.NORMAL)
                        .price(request.getPrice()).isDefault(true).build()
        );
    }

    private List<MenuItemVariant> updateVariants(MenuItem menuItem, List<MenuItemVariant> existingVariants, MenuItemReqDto request) {
        boolean currentlyHasTwoPortions = existingVariants.size() > 1;

        if (currentlyHasTwoPortions && !request.isHasMultiplePortions()) {
            throw new InvalidCatalogOperationException("Cannot remove a portion from an item that already has two - deactivate this item and create a new one instead");
        }

        MenuItemVariant normal = existingVariants.stream()
                .filter(variant -> variant.getPortionType() == PortionType.NORMAL)
                .findFirst()
                .orElseThrow(() -> new IllegalStateException("Menu item has no Normal variant"));

        if (!currentlyHasTwoPortions && !request.isHasMultiplePortions()) {
            normal.setPrice(request.getPrice());
            menuItemVariantRepo.save(normal);
            return List.of(normal);
        }

        if (!currentlyHasTwoPortions) {
            // Adding a Large portion to a previously single-portion item.
            normal.setPrice(request.getNormalPrice());
            normal.setDefault(false);
            menuItemVariantRepo.save(normal);

            MenuItemVariant large = MenuItemVariant.builder()
                    .item(menuItem).portionType(PortionType.LARGE)
                    .price(request.getLargePrice()).isDefault(true).build();
            menuItemVariantRepo.save(large);
            return List.of(normal, large);
        }

        MenuItemVariant large = existingVariants.stream()
                .filter(variant -> variant.getPortionType() == PortionType.LARGE)
                .findFirst()
                .orElseThrow(() -> new IllegalStateException("Menu item has no Large variant"));
        normal.setPrice(request.getNormalPrice());
        large.setPrice(request.getLargePrice());
        menuItemVariantRepo.save(normal);
        menuItemVariantRepo.save(large);
        return List.of(normal, large);
    }

    private MenuItem findByUuid(UUID uuid) {
        return menuItemRepo.findByUuid(uuid)
                .orElseThrow(() -> new ResourceNotFoundException("Menu item not found"));
    }

    private Category findCategoryByUuid(UUID uuid) {
        return categoryRepo.findByUuid(uuid)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
    }

    private MenuItemResDto toResDto(MenuItem menuItem, List<MenuItemVariant> variants) {
        return MenuItemResDto.builder()
                .uuid(menuItem.getUuid())
                .categoryUuid(menuItem.getCategory().getUuid())
                .categoryName(menuItem.getCategory().getName())
                .categoryActive(menuItem.getCategory().isActive())
                .name(menuItem.getName())
                .description(menuItem.getDescription())
                .imageUrl(menuItem.getImageUrl())
                .active(menuItem.isActive())
                .variants(variants.stream().map(this::toVariantResDto).toList())
                .build();
    }

    private MenuItemVariantResDto toVariantResDto(MenuItemVariant variant) {
        return MenuItemVariantResDto.builder()
                .uuid(variant.getUuid())
                .portionType(variant.getPortionType())
                .price(variant.getPrice())
                .isDefault(variant.isDefault())
                .build();
    }
}

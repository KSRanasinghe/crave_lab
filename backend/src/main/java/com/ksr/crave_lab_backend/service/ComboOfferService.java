package com.ksr.crave_lab_backend.service;

import com.ksr.crave_lab_backend.dto.ComboOfferItemReqDto;
import com.ksr.crave_lab_backend.dto.ComboOfferItemResDto;
import com.ksr.crave_lab_backend.dto.ComboOfferReqDto;
import com.ksr.crave_lab_backend.dto.ComboOfferResDto;
import com.ksr.crave_lab_backend.exception.InvalidCatalogOperationException;
import com.ksr.crave_lab_backend.exception.ResourceNotFoundException;
import com.ksr.crave_lab_backend.model.ComboOffer;
import com.ksr.crave_lab_backend.model.ComboOfferItem;
import com.ksr.crave_lab_backend.model.MenuItemVariant;
import com.ksr.crave_lab_backend.repo.ComboOfferItemRepo;
import com.ksr.crave_lab_backend.repo.ComboOfferRepo;
import com.ksr.crave_lab_backend.repo.MenuItemVariantRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

// Super Admin managing combo offers - fixed-price bundles of specific
// menu item variants (see PRD 5.1).
@Service
@RequiredArgsConstructor
public class ComboOfferService {

    private final ComboOfferRepo comboOfferRepo;
    private final ComboOfferItemRepo comboOfferItemRepo;
    private final MenuItemVariantRepo menuItemVariantRepo;
    private final ActivityLogService activityLogService;

    @Transactional
    public ComboOfferResDto createComboOffer(ComboOfferReqDto request, UUID currentUserUuid) {
        ComboOffer comboOffer = ComboOffer.builder()
                .name(request.getName())
                .imageUrl(request.getImageUrl())
                .price(request.getPrice())
                .build();
        comboOfferRepo.save(comboOffer);

        List<ComboOfferItem> items = buildItems(comboOffer, request.getItems());
        comboOfferItemRepo.saveAll(items);
        activityLogService.log(currentUserUuid, "Created combo offer " + comboOffer.getName());

        return toResDto(comboOffer, items);
    }

    public List<ComboOfferResDto> listComboOffers() {
        return comboOfferRepo.findAll(Sort.by("id")).stream()
                .map(comboOffer -> toResDto(comboOffer, comboOfferItemRepo.findByComboOfferId(comboOffer.getId())))
                .toList();
    }

    // The combo offers customers see.
    public List<ComboOfferResDto> listActiveComboOffers() {
        return comboOfferRepo.findByActiveTrue(Sort.by("id")).stream()
                .map(comboOffer -> toResDto(comboOffer, comboOfferItemRepo.findByComboOfferId(comboOffer.getId())))
                .toList();
    }

    @Transactional
    public ComboOfferResDto updateComboOffer(UUID uuid, ComboOfferReqDto request, UUID currentUserUuid) {
        ComboOffer comboOffer = findByUuid(uuid);
        comboOffer.setName(request.getName());
        comboOffer.setImageUrl(request.getImageUrl());
        comboOffer.setPrice(request.getPrice());
        comboOfferRepo.save(comboOffer);

        comboOfferItemRepo.deleteAll(comboOfferItemRepo.findByComboOfferId(comboOffer.getId()));
        List<ComboOfferItem> items = buildItems(comboOffer, request.getItems());
        comboOfferItemRepo.saveAll(items);
        activityLogService.log(currentUserUuid, "Updated combo offer " + comboOffer.getName());

        return toResDto(comboOffer, items);
    }

    public ComboOfferResDto deactivateComboOffer(UUID uuid, UUID currentUserUuid) {
        return setActive(uuid, false, currentUserUuid);
    }

    // Blocked if any of the combo's items is itself deactivated - it was
    // most likely cascade-deactivated along with that item (see PRD 5.1)
    // and reactivating it here would re-advertise something incomplete.
    public ComboOfferResDto reactivateComboOffer(UUID uuid, UUID currentUserUuid) {
        ComboOffer comboOffer = findByUuid(uuid);
        List<ComboOfferItem> items = comboOfferItemRepo.findByComboOfferId(comboOffer.getId());
        boolean hasInactiveItem = items.stream().anyMatch(item -> !item.getMenuItemVariant().getItem().isActive());
        if (hasInactiveItem) {
            throw new InvalidCatalogOperationException("Cannot reactivate - one of this combo's items is deactivated");
        }

        return setActive(uuid, true, currentUserUuid);
    }

    private ComboOfferResDto setActive(UUID uuid, boolean active, UUID currentUserUuid) {
        ComboOffer comboOffer = findByUuid(uuid);
        comboOffer.setActive(active);
        comboOfferRepo.save(comboOffer);
        activityLogService.log(currentUserUuid, (active ? "Reactivated" : "Deactivated") + " combo offer " + comboOffer.getName());

        return toResDto(comboOffer, comboOfferItemRepo.findByComboOfferId(comboOffer.getId()));
    }

    private List<ComboOfferItem> buildItems(ComboOffer comboOffer, List<ComboOfferItemReqDto> itemRequests) {
        long differentItems = itemRequests.stream().map(ComboOfferItemReqDto::getMenuItemVariantUuid).distinct().count();
        if (differentItems < itemRequests.size()) {
            throw new InvalidCatalogOperationException("Add each item only once and change its quantity instead");
        }

        return itemRequests.stream().map(itemRequest -> {
            MenuItemVariant variant = menuItemVariantRepo.findByUuid(itemRequest.getMenuItemVariantUuid())
                    .orElseThrow(() -> new ResourceNotFoundException("Menu item variant not found"));
            if (!variant.getItem().isActive()) {
                throw new InvalidCatalogOperationException("Cannot add " + variant.getItem().getName() + " - it's deactivated");
            }

            ComboOfferItem item = new ComboOfferItem();
            item.setComboOffer(comboOffer);
            item.setMenuItemVariant(variant);
            item.setQuantity(itemRequest.getQuantity());
            return item;
        }).toList();
    }

    private ComboOffer findByUuid(UUID uuid) {
        return comboOfferRepo.findByUuid(uuid)
                .orElseThrow(() -> new ResourceNotFoundException("Combo offer not found"));
    }

    private ComboOfferResDto toResDto(ComboOffer comboOffer, List<ComboOfferItem> items) {
        return ComboOfferResDto.builder()
                .uuid(comboOffer.getUuid())
                .name(comboOffer.getName())
                .imageUrl(comboOffer.getImageUrl())
                .price(comboOffer.getPrice())
                .active(comboOffer.isActive())
                .items(items.stream().map(this::toItemResDto).toList())
                .build();
    }

    private ComboOfferItemResDto toItemResDto(ComboOfferItem item) {
        MenuItemVariant variant = item.getMenuItemVariant();
        return ComboOfferItemResDto.builder()
                .menuItemVariantUuid(variant.getUuid())
                .menuItemName(variant.getItem().getName())
                .portionType(variant.getPortionType())
                .quantity(item.getQuantity())
                .build();
    }
}

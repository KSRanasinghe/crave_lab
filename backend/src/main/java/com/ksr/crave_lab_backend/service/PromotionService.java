package com.ksr.crave_lab_backend.service;

import com.ksr.crave_lab_backend.dto.PromotionReqDto;
import com.ksr.crave_lab_backend.dto.PromotionResDto;
import com.ksr.crave_lab_backend.exception.InvalidDateRangeException;
import com.ksr.crave_lab_backend.exception.ResourceNotFoundException;
import com.ksr.crave_lab_backend.model.Promotion;
import com.ksr.crave_lab_backend.repo.PromotionRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

// Super Admin managing daily promotions (see PRD 5.1).
@Service
@RequiredArgsConstructor
public class PromotionService {

    private final PromotionRepo promotionRepo;
    private final ActivityLogService activityLogService;

    public PromotionResDto createPromotion(PromotionReqDto request, UUID currentUserUuid) {
        validateDateRange(request);
        if (request.getEndDate().isBefore(LocalDate.now())) {
            throw new InvalidDateRangeException("Cannot create a promotion that has already ended");
        }

        Promotion promotion = Promotion.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .imageUrl(request.getImageUrl())
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .build();
        promotionRepo.save(promotion);
        activityLogService.log(currentUserUuid, "Created promotion " + promotion.getTitle());

        return toResDto(promotion);
    }

    public List<PromotionResDto> listPromotions() {
        return promotionRepo.findAll().stream()
                .map(this::toResDto)
                .toList();
    }

    public PromotionResDto updatePromotion(UUID uuid, PromotionReqDto request, UUID currentUserUuid) {
        validateDateRange(request);

        Promotion promotion = findByUuid(uuid);
        promotion.setTitle(request.getTitle());
        promotion.setDescription(request.getDescription());
        promotion.setImageUrl(request.getImageUrl());
        promotion.setStartDate(request.getStartDate());
        promotion.setEndDate(request.getEndDate());
        promotionRepo.save(promotion);
        activityLogService.log(currentUserUuid, "Updated promotion " + promotion.getTitle());

        return toResDto(promotion);
    }

    // Deactivating (not deleting) a promotion keeps it in the back office's
    // history instead of erasing it outright.
    public PromotionResDto deactivatePromotion(UUID uuid, UUID currentUserUuid) {
        return setActive(uuid, false, currentUserUuid);
    }

    public PromotionResDto reactivatePromotion(UUID uuid, UUID currentUserUuid) {
        Promotion promotion = findByUuid(uuid);
        if (promotion.getEndDate().isBefore(LocalDate.now())) {
            throw new InvalidDateRangeException("Cannot reactivate a promotion that has already ended");
        }

        promotion.setActive(true);
        promotionRepo.save(promotion);
        activityLogService.log(currentUserUuid, "Reactivated promotion " + promotion.getTitle());

        return toResDto(promotion);
    }

    private PromotionResDto setActive(UUID uuid, boolean active, UUID currentUserUuid) {
        Promotion promotion = findByUuid(uuid);
        promotion.setActive(active);
        promotionRepo.save(promotion);
        activityLogService.log(currentUserUuid, (active ? "Reactivated" : "Deactivated") + " promotion " + promotion.getTitle());

        return toResDto(promotion);
    }

    private void validateDateRange(PromotionReqDto request) {
        if (request.getEndDate().isBefore(request.getStartDate())) {
            throw new InvalidDateRangeException("End date cannot be before start date");
        }
    }

    private Promotion findByUuid(UUID uuid) {
        return promotionRepo.findByUuid(uuid)
                .orElseThrow(() -> new ResourceNotFoundException("Promotion not found"));
    }

    private PromotionResDto toResDto(Promotion promotion) {
        return PromotionResDto.builder()
                .uuid(promotion.getUuid())
                .title(promotion.getTitle())
                .description(promotion.getDescription())
                .imageUrl(promotion.getImageUrl())
                .startDate(promotion.getStartDate())
                .endDate(promotion.getEndDate())
                .active(promotion.isActive())
                .build();
    }
}

package com.ksr.crave_lab_backend.service;

import com.ksr.crave_lab_backend.dto.RestaurantSettingsResDto;
import com.ksr.crave_lab_backend.dto.UpdateRestaurantSettingsReqDto;
import com.ksr.crave_lab_backend.exception.InvalidDateRangeException;
import com.ksr.crave_lab_backend.model.RestaurantSettings;
import com.ksr.crave_lab_backend.repo.RestaurantSettingsRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.UUID;

// Restaurant-wide settings, managed only by Super Admin (see PRD 5.1, 7).
// Only one row ever exists - RestaurantSettingsSeeder creates it at startup.
@Service
@RequiredArgsConstructor
public class RestaurantSettingsService {

    private final RestaurantSettingsRepo restaurantSettingsRepo;
    private final ActivityLogService activityLogService;

    public RestaurantSettingsResDto getSettings() {
        return toResDto(findSettings());
    }

    public RestaurantSettingsResDto updateSettings(UpdateRestaurantSettingsReqDto request, UUID currentUserUuid) {
        if (request.getOpenTime() != null && request.getCloseTime() != null
                && !request.getCloseTime().isAfter(request.getOpenTime())) {
            throw new InvalidDateRangeException("Closing time must be after opening time");
        }

        RestaurantSettings settings = findSettings();

        settings.setDeliveryFee(request.getDeliveryFee());
        settings.setMinDeliveryOrderValue(request.getMinDeliveryOrderValue());
        settings.setOpenTime(request.getOpenTime());
        settings.setCloseTime(request.getCloseTime());
        restaurantSettingsRepo.save(settings);
        activityLogService.log(currentUserUuid, "Updated restaurant settings");

        return toResDto(settings);
    }

    private RestaurantSettings findSettings() {
        return restaurantSettingsRepo.findFirstByOrderById()
                .orElseThrow(() -> new IllegalStateException("Restaurant settings are missing"));
    }

    private RestaurantSettingsResDto toResDto(RestaurantSettings settings) {
        return RestaurantSettingsResDto.builder()
                .deliveryFee(settings.getDeliveryFee())
                .minDeliveryOrderValue(settings.getMinDeliveryOrderValue())
                .openTime(settings.getOpenTime())
                .closeTime(settings.getCloseTime())
                .updatedAt(settings.getUpdatedAt())
                .build();
    }
}

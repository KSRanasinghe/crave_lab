package com.ksr.crave_lab_backend.config;

import com.ksr.crave_lab_backend.model.RestaurantSettings;
import com.ksr.crave_lab_backend.repo.RestaurantSettingsRepo;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalTime;

// Creates the one settings row from the RESTAURANT_* values in .env.
// After that, only the Settings page changes it.
@Slf4j
@Component
@RequiredArgsConstructor
public class RestaurantSettingsSeeder implements ApplicationRunner {

    private final RestaurantSettingsRepo restaurantSettingsRepo;

    @Value("${app.restaurant.open-time}")
    private String openTime;

    @Value("${app.restaurant.close-time}")
    private String closeTime;

    @Value("${app.restaurant.delivery-fee}")
    private BigDecimal deliveryFee;

    @Value("${app.restaurant.min-delivery-order-value}")
    private BigDecimal minDeliveryOrderValue;

    @Override
    public void run(ApplicationArguments args) {
        if (restaurantSettingsRepo.count() > 0) {
            log.info("Restaurant settings already exist - skipping auto-seed.");
            return;
        }

        LocalTime open = LocalTime.parse(openTime);
        LocalTime close = LocalTime.parse(closeTime);
        if (!close.isAfter(open)) {
            throw new IllegalStateException("RESTAURANT_CLOSE_TIME must be after RESTAURANT_OPEN_TIME");
        }

        restaurantSettingsRepo.save(RestaurantSettings.builder()
                .openTime(open)
                .closeTime(close)
                .deliveryFee(deliveryFee)
                .minDeliveryOrderValue(minDeliveryOrderValue)
                .build());

        log.info("Restaurant settings auto-created.");
    }
}

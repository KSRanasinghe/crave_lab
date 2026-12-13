package com.ksr.crave_lab_backend.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalTime;

// The current restaurant-wide settings, as shown in the back office (see PRD 5.1, 7).
@Getter
@Builder
public class RestaurantSettingsResDto {
    private final BigDecimal deliveryFee;
    private final BigDecimal minDeliveryOrderValue;
    private final LocalTime openTime;
    private final LocalTime closeTime;
    private final Instant updatedAt;
}

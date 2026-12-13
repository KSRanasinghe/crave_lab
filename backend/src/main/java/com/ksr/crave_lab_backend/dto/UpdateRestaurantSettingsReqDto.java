package com.ksr.crave_lab_backend.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalTime;

// Super Admin setting the restaurant-wide values (see PRD 5.1, 7).
// openTime/closeTime are optional - left null means "not set yet".
@Getter
@Setter
public class UpdateRestaurantSettingsReqDto {

    @NotNull(message = "Delivery fee is required")
    @DecimalMin(value = "0", message = "Delivery fee cannot be negative")
    private BigDecimal deliveryFee;

    @NotNull(message = "Minimum delivery order value is required")
    @DecimalMin(value = "0", message = "Minimum delivery order value cannot be negative")
    private BigDecimal minDeliveryOrderValue;

    private LocalTime openTime;

    private LocalTime closeTime;
}

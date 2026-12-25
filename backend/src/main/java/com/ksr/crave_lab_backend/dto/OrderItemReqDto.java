package com.ksr.crave_lab_backend.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

// One menu item line on a walk-in order (see PRD 5.2). There's no
// customization note - orders are made up of fixed menu item portions
// and combo offers only (see PRD 7).
@Getter
@Setter
public class OrderItemReqDto {

    @NotNull(message = "Choose a menu item")
    private UUID menuItemVariantUuid;

    @Min(value = 1, message = "Quantity must be at least 1")
    @Max(value = 100, message = "Quantity can't be more than 100")
    private int quantity;
}

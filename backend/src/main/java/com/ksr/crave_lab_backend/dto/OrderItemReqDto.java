package com.ksr.crave_lab_backend.dto;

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

    @NotNull
    private UUID menuItemVariantUuid;

    @Min(1)
    private int quantity;
}

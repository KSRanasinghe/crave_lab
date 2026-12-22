package com.ksr.crave_lab_backend.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.UUID;

// Super Admin adding or editing a dish/drink on the menu (see PRD 5.1).
//
// price is used when hasMultiplePortions is false (one NORMAL variant).
// normalPrice/largePrice are used when it's true (two variants). Which
// pair is required depends on hasMultiplePortions, so that can't be
// expressed with @NotNull here - MenuItemService checks it.
@Getter
@Setter
public class MenuItemReqDto {

    @NotNull(message = "Category is required")
    private UUID categoryUuid;

    @NotBlank(message = "Item name is required")
    private String name;

    private String description;

    private String imageUrl;

    private boolean hasMultiplePortions;

    @DecimalMin(value = "0", message = "Price cannot be negative")
    private BigDecimal price;

    @DecimalMin(value = "0", message = "Price cannot be negative")
    private BigDecimal normalPrice;

    @DecimalMin(value = "0", message = "Price cannot be negative")
    private BigDecimal largePrice;
}

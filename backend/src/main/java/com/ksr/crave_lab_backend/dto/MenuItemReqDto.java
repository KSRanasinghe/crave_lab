package com.ksr.crave_lab_backend.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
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
    @Size(max = 100, message = "Item name can't be longer than 100 characters")
    private String name;

    @Size(max = 255, message = "Description can't be longer than 255 characters")
    private String description;

    @Size(max = 255, message = "Photo link is too long")
    private String imageUrl;

    private boolean hasMultiplePortions;

    @DecimalMin(value = "0.01", message = "Price must be more than 0")
    @Digits(integer = 8, fraction = 2, message = "Price is too large or has more than 2 decimals")
    private BigDecimal price;

    @DecimalMin(value = "0.01", message = "Price must be more than 0")
    @Digits(integer = 8, fraction = 2, message = "Price is too large or has more than 2 decimals")
    private BigDecimal normalPrice;

    @DecimalMin(value = "0.01", message = "Price must be more than 0")
    @Digits(integer = 8, fraction = 2, message = "Price is too large or has more than 2 decimals")
    private BigDecimal largePrice;
}

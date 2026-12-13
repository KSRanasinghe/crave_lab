package com.ksr.crave_lab_backend.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.UUID;

// Super Admin adding or editing a dish/drink on the menu (see PRD 5.1).
@Getter
@Setter
public class MenuItemReqDto {

    @NotNull(message = "Category is required")
    private UUID categoryUuid;

    @NotBlank(message = "Item name is required")
    private String name;

    private String description;

    @NotNull(message = "Price is required")
    @DecimalMin(value = "0", message = "Price cannot be negative")
    private BigDecimal price;

    private String imageUrl;
}

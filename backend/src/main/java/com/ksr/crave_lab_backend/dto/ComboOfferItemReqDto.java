package com.ksr.crave_lab_backend.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
public class ComboOfferItemReqDto {

    @NotNull(message = "Choose a menu item")
    private UUID menuItemVariantUuid;

    @Min(value = 1, message = "Quantity must be at least 1")
    @Max(value = 100, message = "Quantity can't be more than 100")
    private int quantity;
}

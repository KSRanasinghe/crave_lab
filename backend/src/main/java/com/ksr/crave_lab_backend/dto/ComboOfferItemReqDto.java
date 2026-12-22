package com.ksr.crave_lab_backend.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
public class ComboOfferItemReqDto {

    @NotNull
    private UUID menuItemVariantUuid;

    @Min(1)
    private int quantity;
}

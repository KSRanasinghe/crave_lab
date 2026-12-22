package com.ksr.crave_lab_backend.dto;

import com.ksr.crave_lab_backend.model.enums.PortionType;
import lombok.Builder;
import lombok.Getter;

import java.util.UUID;

@Getter
@Builder
public class ComboOfferItemResDto {
    private final UUID menuItemVariantUuid;
    private final String menuItemName;
    private final PortionType portionType;
    private final int quantity;
}

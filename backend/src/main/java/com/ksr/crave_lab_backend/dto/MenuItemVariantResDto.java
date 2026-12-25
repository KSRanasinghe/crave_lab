package com.ksr.crave_lab_backend.dto;

import com.ksr.crave_lab_backend.model.enums.PortionType;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.UUID;

@Getter
@Builder
public class MenuItemVariantResDto {
    private final UUID uuid;
    private final PortionType portionType;
    private final BigDecimal price;
    private final boolean isDefault;
}

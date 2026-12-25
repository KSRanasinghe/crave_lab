package com.ksr.crave_lab_backend.dto;

import com.ksr.crave_lab_backend.model.enums.PortionType;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
public class OrderItemResDto {
    private final String menuItemName;
    private final PortionType portionType;
    private final int quantity;
    private final BigDecimal unitPrice;
}

package com.ksr.crave_lab_backend.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;

// The whole cart. The count and the total include only available lines.
@Getter
@Builder
public class CartResDto {
    private final List<CartItemResDto> items;
    private final int itemCount;
    private final BigDecimal total;
}

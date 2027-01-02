package com.ksr.crave_lab_backend.dto;

import com.ksr.crave_lab_backend.model.enums.PortionType;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.UUID;

// One line in the cart: a dish or a combo offer.
@Getter
@Builder
public class CartItemResDto {
    private final UUID uuid;
    private final String name;
    // Null for a combo offer.
    private final PortionType portionType;
    private final BigDecimal unitPrice;
    private final int quantity;
    private final BigDecimal lineTotal;
    // False when the admin has turned it off. It can't be ordered then.
    private final boolean available;
}

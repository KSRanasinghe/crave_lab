package com.ksr.crave_lab_backend.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
public class OrderComboOfferResDto {
    private final String comboOfferName;
    private final int quantity;
    private final BigDecimal unitPrice;
}

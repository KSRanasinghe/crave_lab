package com.ksr.crave_lab_backend.dto;

import com.ksr.crave_lab_backend.model.enums.PortionType;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

// One top-selling item portion or combo offer.
@Getter
@Builder
public class BestSellerResDto {
    private final String name;
    // Null for a combo offer.
    private final PortionType portionType;
    private final long quantity;
    private final BigDecimal revenue;
}

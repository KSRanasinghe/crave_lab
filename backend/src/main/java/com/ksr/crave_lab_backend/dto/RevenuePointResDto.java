package com.ksr.crave_lab_backend.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

// One day, month or year in a revenue report.
@Getter
@Builder
public class RevenuePointResDto {
    private final String label;
    private final long orders;
    private final BigDecimal cash;
    private final BigDecimal card;
    private final BigDecimal online;
    private final BigDecimal revenue;
}

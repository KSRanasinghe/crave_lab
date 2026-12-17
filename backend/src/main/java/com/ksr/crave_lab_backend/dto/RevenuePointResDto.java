package com.ksr.crave_lab_backend.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

// One point on a revenue chart (see PRD 5.1) - "label" is a date/month/year
// string depending on the requested period, ready to plug straight into a
// chart's x-axis without any reshaping on the frontend.
@Getter
@Builder
public class RevenuePointResDto {
    private final String label;
    private final BigDecimal revenue;
}

package com.ksr.crave_lab_backend.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;

// Everything the Revenue page shows for one period (see PRD 5.1).
@Getter
@Builder
public class RevenueReportResDto {
    private final BigDecimal revenue;
    private final long orders;
    // Null for ANNUAL, which already shows every year.
    private final BigDecimal previousRevenue;
    private final Long previousOrders;
    private final List<RevenuePointResDto> points;
    private final List<BestSellerResDto> bestSellers;
}

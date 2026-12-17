package com.ksr.crave_lab_backend.service;

import com.ksr.crave_lab_backend.dto.RevenuePointResDto;
import com.ksr.crave_lab_backend.model.enums.PaymentStatus;
import com.ksr.crave_lab_backend.model.enums.ReportPeriod;
import com.ksr.crave_lab_backend.repo.PaymentRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

// Super Admin's revenue reports (see PRD 5.1) - fixed default windows
// (last 30 days / 12 months / all years), no custom date range for now.
@Service
@RequiredArgsConstructor
public class ReportService {

    private static final int DAILY_WINDOW_DAYS = 30;
    private static final int MONTHLY_WINDOW_MONTHS = 12;

    private final PaymentRepo paymentRepo;

    public List<RevenuePointResDto> getRevenue(ReportPeriod period) {
        String succeeded = PaymentStatus.SUCCEEDED.name();
        List<PaymentRepo.RevenuePoint> points = switch (period) {
            case DAILY -> paymentRepo.findDailyRevenue(Instant.now().minus(DAILY_WINDOW_DAYS, ChronoUnit.DAYS), succeeded);
            case MONTHLY -> paymentRepo.findMonthlyRevenue(Instant.now().minus(30L * MONTHLY_WINDOW_MONTHS, ChronoUnit.DAYS), succeeded);
            case ANNUAL -> paymentRepo.findAnnualRevenue(succeeded);
        };

        return points.stream()
                .map(point -> RevenuePointResDto.builder()
                        .label(point.getLabel())
                        .revenue(point.getRevenue())
                        .build())
                .toList();
    }
}

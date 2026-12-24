package com.ksr.crave_lab_backend.service;

import com.ksr.crave_lab_backend.dto.RevenuePointResDto;
import com.ksr.crave_lab_backend.dto.RevenueReportResDto;
import com.ksr.crave_lab_backend.exception.InvalidDateRangeException;
import com.ksr.crave_lab_backend.model.enums.ReportPeriod;
import com.ksr.crave_lab_backend.repo.PaymentRepo;
import com.ksr.crave_lab_backend.repo.PaymentRepo.RevenueRow;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class ReportServiceTest {

    private static final ZonedDateTime NOW = ZonedDateTime.of(2026, 12, 24, 15, 0, 0, 0, ZoneId.of("Asia/Colombo"));

    private final PaymentRepo paymentRepo = mock(PaymentRepo.class);
    private final ReportService reportService = new ReportService(paymentRepo);

    @Test
    void runningMonthStopsTodayAndFillsQuietDays() {
        List<RevenueRow> rows = List.of(row("2026-12-23", 1, "600"), row("2026-12-24", 4, "1950"));
        when(paymentRepo.findRevenue(any(), eq(colombo("2026-12-01T00:00")), any())).thenReturn(rows);

        RevenueReportResDto report = reportService.getRevenue(ReportPeriod.DAILY, null, NOW);

        assertThat(report.getPoints()).hasSize(24);
        assertThat(report.getPoints().getFirst().getRevenue()).isEqualByComparingTo("0");
        assertThat(report.getPoints().getLast().getRevenue()).isEqualByComparingTo("1950");
        assertThat(report.getRevenue()).isEqualByComparingTo("2550");
        assertThat(report.getOrders()).isEqualTo(5);
    }

    @Test
    void runningMonthIsComparedToSameStretchOfLastMonth() {
        reportService.getRevenue(ReportPeriod.DAILY, null, NOW);

        verify(paymentRepo).findRevenue("yyyy-MM-dd", colombo("2026-11-01T00:00"), colombo("2026-11-24T15:00"));
    }

    @Test
    void finishedMonthIsShownAndComparedInFull() {
        RevenueReportResDto report = reportService.getRevenue(ReportPeriod.DAILY, LocalDate.of(2026, 2, 10), NOW);

        assertThat(report.getPoints()).hasSize(28);
        verify(paymentRepo).findRevenue("yyyy-MM-dd", colombo("2026-02-01T00:00"), colombo("2026-03-01T00:00"));
        verify(paymentRepo).findRevenue("yyyy-MM-dd", colombo("2026-01-01T00:00"), colombo("2026-02-01T00:00"));
    }

    @Test
    void finishedYearHasTwelveMonths() {
        RevenueReportResDto report = reportService.getRevenue(ReportPeriod.MONTHLY, LocalDate.of(2025, 6, 1), NOW);

        assertThat(report.getPoints()).extracting(RevenuePointResDto::getLabel)
                .hasSize(12).startsWith("2025-01").endsWith("2025-12");
    }

    @Test
    void annualStartsAtFirstSaleAndHasNoComparison() {
        List<RevenueRow> rows = List.of(row("2024", 2, "100"), row("2026", 3, "300"));
        when(paymentRepo.findRevenue(any(), any(), any())).thenReturn(rows);

        RevenueReportResDto report = reportService.getRevenue(ReportPeriod.ANNUAL, null, NOW);

        assertThat(report.getPoints()).extracting(RevenuePointResDto::getLabel).containsExactly("2024", "2025", "2026");
        assertThat(report.getPreviousRevenue()).isNull();
    }

    @Test
    void futureDateIsRejected() {
        assertThatThrownBy(() -> reportService.getRevenue(ReportPeriod.DAILY, LocalDate.of(2027, 1, 1), NOW))
                .isInstanceOf(InvalidDateRangeException.class);
    }

    private static Instant colombo(String localDateTime) {
        return LocalDateTime.parse(localDateTime).atZone(ZoneId.of("Asia/Colombo")).toInstant();
    }

    private static RevenueRow row(String label, long orders, String revenue) {
        RevenueRow row = mock(RevenueRow.class);
        when(row.getLabel()).thenReturn(label);
        when(row.getOrders()).thenReturn(orders);
        when(row.getRevenue()).thenReturn(new BigDecimal(revenue));
        return row;
    }
}

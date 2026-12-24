package com.ksr.crave_lab_backend.service;

import com.ksr.crave_lab_backend.dto.BestSellerResDto;
import com.ksr.crave_lab_backend.dto.RevenuePointResDto;
import com.ksr.crave_lab_backend.dto.RevenueReportResDto;
import com.ksr.crave_lab_backend.exception.InvalidDateRangeException;
import com.ksr.crave_lab_backend.model.enums.PortionType;
import com.ksr.crave_lab_backend.model.enums.ReportPeriod;
import com.ksr.crave_lab_backend.repo.PaymentRepo;
import com.ksr.crave_lab_backend.repo.PaymentRepo.BestSellerRow;
import com.ksr.crave_lab_backend.repo.PaymentRepo.RevenueRow;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.Period;
import java.time.Year;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

// Super Admin's revenue reports (see PRD 5.1).
@Service
@RequiredArgsConstructor
public class ReportService {

    private static final ZoneId BUSINESS_ZONE = ZoneId.of("Asia/Colombo");

    private final PaymentRepo paymentRepo;

    // DAILY = days of the date's month, MONTHLY = months of its year, ANNUAL = every year.
    public RevenueReportResDto getRevenue(ReportPeriod period, LocalDate date) {
        return getRevenue(period, date, ZonedDateTime.now(BUSINESS_ZONE));
    }

    // "now" is a parameter so tests can pick the day.
    RevenueReportResDto getRevenue(ReportPeriod period, LocalDate date, ZonedDateTime now) {
        LocalDate today = now.toLocalDate();
        LocalDate chosen = date == null ? today : date;
        if (chosen.isAfter(today)) {
            throw new InvalidDateRangeException("Report date cannot be in the future");
        }

        LocalDate start = switch (period) {
            case DAILY -> chosen.withDayOfMonth(1);
            case MONTHLY -> chosen.withDayOfYear(1);
            case ANNUAL -> LocalDate.EPOCH;
        };
        // How far back the comparison goes. Annual has none.
        Period length = switch (period) {
            case DAILY -> Period.ofMonths(1);
            case MONTHLY -> Period.ofYears(1);
            case ANNUAL -> null;
        };

        // A period still running stops at this moment, not at its end.
        ZonedDateTime from = start.atStartOfDay(BUSINESS_ZONE);
        ZonedDateTime to = length == null || from.plus(length).isAfter(now) ? now : from.plus(length);

        List<RevenueRow> rows = findRows(period, from, to);
        // Same stretch of the previous period, so a half month is never compared to a full one.
        List<RevenueRow> previous = length == null ? null : findRows(period, from.minus(length), to.minus(length));

        return RevenueReportResDto.builder()
                .revenue(sumRevenue(rows))
                .orders(sumOrders(rows))
                .previousRevenue(previous == null ? null : sumRevenue(previous))
                .previousOrders(previous == null ? null : sumOrders(previous))
                .points(toPoints(period, start, to, rows))
                .bestSellers(paymentRepo.findBestSellers(from.toInstant(), to.toInstant()).stream().map(this::toBestSeller).toList())
                .build();
    }

    private List<RevenueRow> findRows(ReportPeriod period, ZonedDateTime from, ZonedDateTime to) {
        return paymentRepo.findRevenue(period.getLabelFormat(), from.toInstant(), to.toInstant());
    }

    // One point per day/month/year, with zeros where nothing was sold.
    private List<RevenuePointResDto> toPoints(ReportPeriod period, LocalDate start, ZonedDateTime to, List<RevenueRow> rows) {
        Map<String, RevenueRow> byLabel = rows.stream().collect(Collectors.toMap(RevenueRow::getLabel, Function.identity()));
        LocalDate lastDay = to.minusNanos(1).toLocalDate();
        LocalDate first = start;
        if (period == ReportPeriod.ANNUAL) {
            // Annual starts at the first year that has sales.
            first = rows.isEmpty() ? lastDay.withDayOfYear(1) : Year.parse(rows.getFirst().getLabel()).atDay(1);
        }

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern(period.getLabelFormat());
        return first.datesUntil(lastDay.plusDays(1), period.getStep())
                .map(formatter::format)
                .map(label -> toPoint(label, byLabel.get(label)))
                .toList();
    }

    private RevenuePointResDto toPoint(String label, RevenueRow row) {
        return RevenuePointResDto.builder()
                .label(label)
                .orders(row == null ? 0 : row.getOrders())
                .cash(row == null ? BigDecimal.ZERO : row.getCash())
                .card(row == null ? BigDecimal.ZERO : row.getCard())
                .online(row == null ? BigDecimal.ZERO : row.getOnline())
                .revenue(row == null ? BigDecimal.ZERO : row.getRevenue())
                .build();
    }

    private BestSellerResDto toBestSeller(BestSellerRow row) {
        return BestSellerResDto.builder()
                .name(row.getName())
                .portionType(row.getPortion() == null ? null : PortionType.valueOf(row.getPortion()))
                .quantity(row.getQuantity())
                .revenue(row.getRevenue())
                .build();
    }

    private BigDecimal sumRevenue(List<RevenueRow> rows) {
        return rows.stream().map(RevenueRow::getRevenue).reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private long sumOrders(List<RevenueRow> rows) {
        return rows.stream().mapToLong(RevenueRow::getOrders).sum();
    }
}

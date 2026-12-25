package com.ksr.crave_lab_backend.controller;

import com.ksr.crave_lab_backend.dto.RevenueReportResDto;
import com.ksr.crave_lab_backend.model.enums.ReportPeriod;
import com.ksr.crave_lab_backend.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

// Only a Super Admin can view revenue reports (see PRD 5.1).
@RestController
@RequestMapping("/api/backoffice/reports")
@RequiredArgsConstructor
@PreAuthorize("hasRole('SUPER_ADMIN')")
public class ReportController {

    private final ReportService reportService;

    // date picks which month (DAILY) or year (MONTHLY) to show; today if left out.
    @GetMapping("/revenue")
    public RevenueReportResDto getRevenue(@RequestParam ReportPeriod period, @RequestParam(required = false) LocalDate date) {
        return reportService.getRevenue(period, date);
    }
}

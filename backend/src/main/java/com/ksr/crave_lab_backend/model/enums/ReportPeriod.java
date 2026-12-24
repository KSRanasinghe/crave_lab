package com.ksr.crave_lab_backend.model.enums;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

import java.time.Period;

@Getter
@RequiredArgsConstructor
public enum ReportPeriod {
    DAILY("yyyy-MM-dd", Period.ofDays(1)),
    MONTHLY("yyyy-MM", Period.ofMonths(1)),
    ANNUAL("yyyy", Period.ofYears(1));

    // Works in both Java and PostgreSQL's TO_CHAR.
    private final String labelFormat;
    private final Period step;
}

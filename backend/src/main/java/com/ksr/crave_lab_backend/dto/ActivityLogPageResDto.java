package com.ksr.crave_lab_backend.dto;

import lombok.Builder;
import lombok.Getter;

import java.util.List;

// One page of the activity log, as shown in the back office (see PRD 5.1, 5.4).
@Getter
@Builder
public class ActivityLogPageResDto {
    private final List<ActivityLogResDto> entries;
    private final int page;
    private final int totalPages;
    private final long totalElements;
}

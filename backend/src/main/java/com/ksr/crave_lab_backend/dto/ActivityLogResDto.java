package com.ksr.crave_lab_backend.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.Instant;

// One entry in the "who did what" log, as shown in the back office (see PRD 5.1, 5.4).
@Getter
@Builder
public class ActivityLogResDto {
    private final String username;
    private final String action;
    private final Instant createdAt;
}

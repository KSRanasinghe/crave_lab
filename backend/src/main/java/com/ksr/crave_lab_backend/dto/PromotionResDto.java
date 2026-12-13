package com.ksr.crave_lab_backend.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDate;
import java.util.UUID;

// A daily promotion, as shown in the back office (see PRD 5.1).
@Getter
@Builder
public class PromotionResDto {
    private final UUID uuid;
    private final String title;
    private final String description;
    private final String imageUrl;
    private final LocalDate startDate;
    private final LocalDate endDate;
    private final boolean active;
}

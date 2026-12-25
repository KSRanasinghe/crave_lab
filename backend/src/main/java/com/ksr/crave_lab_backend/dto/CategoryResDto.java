package com.ksr.crave_lab_backend.dto;

import lombok.Builder;
import lombok.Getter;

import java.util.UUID;

// A menu category, as shown in the back office (see PRD 5.1).
@Getter
@Builder
public class CategoryResDto {
    private final UUID uuid;
    private final String name;
    private final int displayOrder;
    private final boolean active;
}

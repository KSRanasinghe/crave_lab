package com.ksr.crave_lab_backend.dto;

import lombok.Builder;
import lombok.Getter;

import java.util.List;
import java.util.UUID;

// A menu item, as shown in the back office (see PRD 5.1).
@Getter
@Builder
public class MenuItemResDto {
    private final UUID uuid;
    private final UUID categoryUuid;
    private final String categoryName;
    private final boolean categoryActive;
    private final String name;
    private final String description;
    private final String imageUrl;
    private final boolean active;
    private final List<MenuItemVariantResDto> variants;
}

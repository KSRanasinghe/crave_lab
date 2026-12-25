package com.ksr.crave_lab_backend.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

// A combo offer, as shown in the back office (see PRD 5.1).
@Getter
@Builder
public class ComboOfferResDto {
    private final UUID uuid;
    private final String name;
    private final String imageUrl;
    private final BigDecimal price;
    private final boolean active;
    private final List<ComboOfferItemResDto> items;
}

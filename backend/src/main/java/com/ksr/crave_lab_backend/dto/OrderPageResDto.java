package com.ksr.crave_lab_backend.dto;

import lombok.Builder;
import lombok.Getter;

import java.util.List;

// One page of orders, as shown in the back office (see PRD 5.1, 5.2).
@Getter
@Builder
public class OrderPageResDto {
    private final List<OrderResDto> entries;
    private final int page;
    private final int totalPages;
    private final long totalElements;
}

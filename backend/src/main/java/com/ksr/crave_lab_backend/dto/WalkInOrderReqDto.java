package com.ksr.crave_lab_backend.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

// Cashier placing an order for a walk-in (in-person) customer (see PRD 5.2).
@Getter
@Setter
public class WalkInOrderReqDto {

    @NotBlank
    private String customerName;

    @NotBlank
    private String customerPhone;

    @NotEmpty
    @Valid
    private List<OrderItemReqDto> items;
}

package com.ksr.crave_lab_backend.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
public class OrderItemReqDto {

    @NotNull
    private UUID menuItemUuid;

    @Min(1)
    private int quantity;

    private String note;
}

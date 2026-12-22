package com.ksr.crave_lab_backend.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.List;

// Super Admin creating or editing a combo offer (see PRD 5.1).
@Getter
@Setter
public class ComboOfferReqDto {

    @NotBlank(message = "Name is required")
    private String name;

    private String imageUrl;

    @NotNull(message = "Price is required")
    @DecimalMin(value = "0", message = "Price cannot be negative")
    private BigDecimal price;

    @NotEmpty(message = "A combo offer needs at least one item")
    @Valid
    private List<ComboOfferItemReqDto> items;
}

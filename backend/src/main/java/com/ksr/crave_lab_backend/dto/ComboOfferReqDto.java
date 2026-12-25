package com.ksr.crave_lab_backend.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.List;

// Super Admin creating or editing a combo offer (see PRD 5.1).
@Getter
@Setter
public class ComboOfferReqDto {

    @NotBlank(message = "Name is required")
    @Size(max = 100, message = "Name can't be longer than 100 characters")
    private String name;

    @Size(max = 255, message = "Photo link is too long")
    private String imageUrl;

    @NotNull(message = "Price is required")
    @DecimalMin(value = "0.01", message = "Price must be more than 0")
    @Digits(integer = 8, fraction = 2, message = "Price is too large or has more than 2 decimals")
    private BigDecimal price;

    @NotEmpty(message = "A combo offer needs at least one item")
    @Valid
    private List<ComboOfferItemReqDto> items;
}

package com.ksr.crave_lab_backend.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

// One combo offer line on a walk-in order (see PRD 5.2).
@Getter
@Setter
public class ComboOfferOrderReqDto {

    @NotNull(message = "Choose a combo offer")
    private UUID comboOfferUuid;

    @Min(value = 1, message = "Quantity must be at least 1")
    @Max(value = 100, message = "Quantity can't be more than 100")
    private int quantity;
}

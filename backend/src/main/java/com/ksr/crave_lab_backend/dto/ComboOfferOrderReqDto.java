package com.ksr.crave_lab_backend.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

// One combo offer line on a walk-in order (see PRD 5.2).
@Getter
@Setter
public class ComboOfferOrderReqDto {

    @NotNull
    private UUID comboOfferUuid;

    @Min(1)
    private int quantity;
}

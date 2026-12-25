package com.ksr.crave_lab_backend.dto;

import com.ksr.crave_lab_backend.model.enums.PaymentMethod;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class MarkOrderPaidReqDto {

    @NotNull(message = "Payment method is required")
    private PaymentMethod paymentMethod;
}

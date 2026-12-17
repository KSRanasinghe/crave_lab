package com.ksr.crave_lab_backend.dto;

import com.ksr.crave_lab_backend.util.PhoneNumberUtil;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Pattern;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

// Cashier placing an order for a walk-in (in-person) customer (see PRD 5.2).
@Getter
@Setter
public class WalkInOrderReqDto {

    @NotBlank
    private String customerTitle;

    @NotBlank
    private String customerName;

    @NotBlank
    @Pattern(regexp = PhoneNumberUtil.E164_PATTERN, message = "Must be a valid mobile number")
    private String customerPhone;

    @NotEmpty
    @Valid
    private List<OrderItemReqDto> items;
}

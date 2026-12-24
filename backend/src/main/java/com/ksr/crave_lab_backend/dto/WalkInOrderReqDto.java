package com.ksr.crave_lab_backend.dto;

import com.ksr.crave_lab_backend.util.PhoneNumberUtil;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

// Cashier placing an order for a walk-in (in-person) customer - same as an
// online customer's cart, individual menu items and combo offers both
// allowed (see PRD 5.2). At least one of items/comboOffers must be
// non-empty - OrderService checks that, since it depends on both fields.
@Getter
@Setter
public class WalkInOrderReqDto {

    @NotBlank
    private String customerTitle;

    @NotBlank
    private String customerFirstName;

    // Optional, matching Customer.lastName (see PRD 5.5).
    private String customerLastName;

    @NotBlank
    @Pattern(regexp = PhoneNumberUtil.E164_PATTERN, message = "Must be a valid mobile number")
    private String customerPhone;

    @Valid
    private List<OrderItemReqDto> items;

    @Valid
    private List<ComboOfferOrderReqDto> comboOffers;
}

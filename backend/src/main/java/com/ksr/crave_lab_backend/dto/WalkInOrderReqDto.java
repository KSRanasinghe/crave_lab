package com.ksr.crave_lab_backend.dto;

import com.ksr.crave_lab_backend.util.PhoneNumberUtil;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.List;

// Cashier placing an order for a walk-in (in-person) customer - same as an
// online customer's cart, individual menu items and combo offers both
// allowed (see PRD 5.2). At least one of items/comboOffers must be
// non-empty - OrderService checks that, since it depends on both fields.
@Getter
@Setter
public class WalkInOrderReqDto {

    @NotBlank(message = "Title is required")
    @Size(max = 20, message = "Title can't be longer than 20 characters")
    private String customerTitle;

    @NotBlank(message = "First name is required")
    @Size(max = 50, message = "First name can't be longer than 50 characters")
    private String customerFirstName;

    // Optional, matching Customer.lastName (see PRD 5.5).
    @Size(max = 50, message = "Last name can't be longer than 50 characters")
    private String customerLastName;

    @NotBlank(message = "Phone number is required")
    @Pattern(regexp = PhoneNumberUtil.E164_PATTERN, message = "Must be a valid mobile number")
    private String customerPhone;

    @Valid
    private List<OrderItemReqDto> items;

    @Valid
    private List<ComboOfferOrderReqDto> comboOffers;

    // Optional. The total the screen showed, so an old price is never charged by surprise.
    private BigDecimal expectedTotal;
}

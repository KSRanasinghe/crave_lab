package com.ksr.crave_lab_backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AddressReqDto {

    @NotBlank(message = "Address line 1 is required")
    @Size(max = 100, message = "Address line 1 can't be longer than 100 characters")
    private String addressLine1;

    // Optional.
    @Size(max = 100, message = "Address line 2 can't be longer than 100 characters")
    private String addressLine2;

    @NotBlank(message = "City is required")
    @Size(max = 50, message = "City can't be longer than 50 characters")
    private String city;

    // True when the customer wants this one as their primary address.
    private boolean primary;
}

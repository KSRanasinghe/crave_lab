package com.ksr.crave_lab_backend.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class CustomerLoginResDto {

    private final String accessToken;
    private final String refreshToken;

    // The names are empty for a brand new customer.
    private final CustomerResDto customer;
}

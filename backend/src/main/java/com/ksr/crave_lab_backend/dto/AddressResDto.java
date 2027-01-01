package com.ksr.crave_lab_backend.dto;

import lombok.Builder;
import lombok.Getter;

import java.util.UUID;

@Getter
@Builder
public class AddressResDto {
    private final UUID uuid;
    private final String addressLine1;
    private final String addressLine2;
    private final String city;
    private final boolean primary;
}

package com.ksr.crave_lab_backend.dto;

import lombok.Builder;
import lombok.Getter;

import java.util.UUID;

// What Cashier sees when searching for an existing customer by phone, to
// reuse their record on a new walk-in order (see PRD 5.2/5.5).
@Getter
@Builder
public class CustomerResDto {
    private final UUID uuid;
    private final String title;
    private final String firstName;
    private final String lastName;
    private final String phone;
}

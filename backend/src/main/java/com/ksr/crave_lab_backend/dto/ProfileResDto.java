package com.ksr.crave_lab_backend.dto;

import lombok.Builder;
import lombok.Getter;

// What a customer sees on their own profile page.
@Getter
@Builder
public class ProfileResDto {
    private final String title;
    private final String firstName;
    private final String lastName;
    private final String phone;
    private final String email;
}

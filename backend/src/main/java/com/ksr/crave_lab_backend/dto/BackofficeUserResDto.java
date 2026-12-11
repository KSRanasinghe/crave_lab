package com.ksr.crave_lab_backend.dto;

import com.ksr.crave_lab_backend.model.enums.BackofficeRole;
import lombok.Builder;
import lombok.Getter;

import java.util.UUID;

// Never includes the password hash - this is what the back office
// dashboard sees when listing staff users.
@Getter
@Builder
public class BackofficeUserResDto {
    private final UUID uuid;
    private final String username;
    private final BackofficeRole role;
    private final boolean active;
}

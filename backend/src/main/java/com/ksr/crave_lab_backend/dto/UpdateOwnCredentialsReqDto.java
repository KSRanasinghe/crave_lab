package com.ksr.crave_lab_backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

// Super Admin changing their own username/password (see PRD 3.2).
// newUsername is optional - leave it out to only change the password.
@Getter
@Setter
public class UpdateOwnCredentialsReqDto {

    @NotBlank(message = "Current password is required")
    private String currentPassword;

    @NotBlank(message = "New password is required")
    @Size(min = 6, message = "Password must be at least 6 characters")
    private String newPassword;

    private String newUsername;
}

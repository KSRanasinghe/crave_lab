package com.ksr.crave_lab_backend.dto;

import com.ksr.crave_lab_backend.model.enums.BackofficeRole;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateBackofficeUserReqDto {

    @NotBlank(message = "Username is required")
    @Size(max = 50, message = "Username can't be longer than 50 characters")
    private String username;

    @NotBlank(message = "Password is required")
    @Size(min = 6, max = 72, message = "Password must be 6 to 72 characters")
    @Pattern(regexp = "[ -~]*", message = "Password can only use English letters, numbers and symbols")
    private String password;

    @NotNull(message = "Role is required")
    private BackofficeRole role;
}

package com.ksr.crave_lab_backend.dto;

import com.ksr.crave_lab_backend.util.PhoneNumberUtil;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateProfileReqDto {

    @NotBlank(message = "Title is required")
    @Size(max = 20, message = "Title can't be longer than 20 characters")
    private String title;

    @NotBlank(message = "First name is required")
    @Size(max = 50, message = "First name can't be longer than 50 characters")
    private String firstName;

    @NotBlank(message = "Last name is required")
    @Size(max = 50, message = "Last name can't be longer than 50 characters")
    private String lastName;

    // Optional, an empty one is fine.
    @Email(message = "Must be a valid email address")
    @Size(max = 255, message = "Email is too long")
    private String email;

    @NotBlank(message = "Phone number is required")
    @Pattern(regexp = PhoneNumberUtil.E164_PATTERN, message = "Must be a valid mobile number")
    private String phone;

    // Only needed when the phone number is a new one.
    @Pattern(regexp = "^\\d{6}$", message = "Code must be 6 digits")
    private String code;
}

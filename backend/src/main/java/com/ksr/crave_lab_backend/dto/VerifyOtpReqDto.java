package com.ksr.crave_lab_backend.dto;

import com.ksr.crave_lab_backend.util.PhoneNumberUtil;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class VerifyOtpReqDto {

    @NotBlank(message = "Phone number is required")
    @Pattern(regexp = PhoneNumberUtil.E164_PATTERN, message = "Must be a valid mobile number")
    private String phone;

    @NotBlank(message = "Code is required")
    @Pattern(regexp = "^\\d{6}$", message = "Code must be 6 digits")
    private String code;
}

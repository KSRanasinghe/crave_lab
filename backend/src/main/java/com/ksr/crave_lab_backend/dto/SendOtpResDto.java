package com.ksr.crave_lab_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class SendOtpResDto {

    // 0 means "Send again" can be used right away.
    private final long resendAfterSeconds;
}

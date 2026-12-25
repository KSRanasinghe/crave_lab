package com.ksr.crave_lab_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

// Returned after a file upload - the frontend saves this URL (e.g. into MenuItemReqDto.imageUrl).
@Getter
@AllArgsConstructor
public class UploadResDto {
    private final String url;
}

package com.ksr.crave_lab_backend.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

// Super Admin creating or editing a menu category, e.g. "Burgers" (see PRD 5.1).
@Getter
@Setter
public class CategoryReqDto {

    @NotBlank(message = "Category name is required")
    private String name;

    private int displayOrder = 0;
}

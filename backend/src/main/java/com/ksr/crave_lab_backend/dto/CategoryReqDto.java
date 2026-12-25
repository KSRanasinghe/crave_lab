package com.ksr.crave_lab_backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

// Super Admin creating or editing a menu category, e.g. "Burgers" (see PRD 5.1).
@Getter
@Setter
public class CategoryReqDto {

    @NotBlank(message = "Category name is required")
    @Size(max = 100, message = "Category name can't be longer than 100 characters")
    private String name;

    private int displayOrder = 0;
}

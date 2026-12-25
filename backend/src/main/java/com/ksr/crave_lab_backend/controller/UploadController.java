package com.ksr.crave_lab_backend.controller;

import com.ksr.crave_lab_backend.dto.UploadResDto;
import com.ksr.crave_lab_backend.service.ImageUploadService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

// File uploads for the back office: menu item and combo offer images (see PRD 5.1).
@RestController
@RequestMapping("/api/backoffice/uploads")
@RequiredArgsConstructor
@PreAuthorize("hasRole('SUPER_ADMIN')")
public class UploadController {

    private final ImageUploadService imageUploadService;

    @PostMapping("/menu-item-image")
    public UploadResDto uploadMenuItemImage(@RequestParam("file") MultipartFile file) {
        return imageUploadService.uploadImage(file, "menu-items");
    }

    @PostMapping("/combo-offer-image")
    public UploadResDto uploadComboOfferImage(@RequestParam("file") MultipartFile file) {
        return imageUploadService.uploadImage(file, "combo-offers");
    }
}

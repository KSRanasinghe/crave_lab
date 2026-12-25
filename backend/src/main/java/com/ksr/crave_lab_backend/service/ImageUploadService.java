package com.ksr.crave_lab_backend.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import com.ksr.crave_lab_backend.dto.UploadResDto;
import com.ksr.crave_lab_backend.exception.InvalidFileUploadException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;
import java.util.Objects;
import java.util.Set;

// Uploads a file to Cloudinary and hands back its URL (see PRD "Tech Stack").
// The URL is what callers actually store (e.g. MenuItemReqDto.imageUrl) -
// this service doesn't know or care who uses it.
@Service
@RequiredArgsConstructor
public class ImageUploadService {

    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of("image/jpeg", "image/png", "image/webp");
    private static final long MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

    private final Cloudinary cloudinary;

    // folder is a Cloudinary folder name under "crave-lab/", e.g. "menu-items" or "promotions".
    public UploadResDto uploadImage(MultipartFile file, String folder) {
        if (file == null || file.isEmpty()) {
            throw new InvalidFileUploadException("No file was uploaded.");
        }
        if (!ALLOWED_CONTENT_TYPES.contains(Objects.requireNonNullElse(file.getContentType(), ""))) {
            throw new InvalidFileUploadException("Only JPEG, PNG or WebP images are allowed.");
        }
        if (file.getSize() > MAX_FILE_SIZE_BYTES) {
            throw new InvalidFileUploadException("Image must be smaller than 5 MB.");
        }

        try {
            Map<?, ?> result = cloudinary.uploader().upload(file.getBytes(), ObjectUtils.asMap(
                    "folder", "crave-lab/" + folder,
                    "resource_type", "image"));
            return new UploadResDto((String) result.get("secure_url"));
        } catch (IOException | RuntimeException e) {
            throw new InvalidFileUploadException("Failed to upload the image. Please try again.");
        }
    }
}

package com.ksr.crave_lab_backend.repo;

import com.ksr.crave_lab_backend.model.Category;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CategoryRepo extends JpaRepository<Category, Long> {

    List<Category> findByActiveTrue();

    // Used when a request comes in with a category's public uuid.
    Optional<Category> findByUuid(UUID uuid);

    // Used to refuse a second category with the same name.
    List<Category> findByNameIgnoreCase(String name);
}

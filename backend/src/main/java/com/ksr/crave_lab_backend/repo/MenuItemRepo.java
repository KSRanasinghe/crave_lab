package com.ksr.crave_lab_backend.repo;

import com.ksr.crave_lab_backend.model.MenuItem;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface MenuItemRepo extends JpaRepository<MenuItem, Long> {

    List<MenuItem> findByCategoryId(Long categoryId, Sort sort);

    // Used when a request comes in with a menu item's public uuid.
    Optional<MenuItem> findByUuid(UUID uuid);
}

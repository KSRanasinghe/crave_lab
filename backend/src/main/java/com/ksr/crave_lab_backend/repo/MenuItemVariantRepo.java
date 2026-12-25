package com.ksr.crave_lab_backend.repo;

import com.ksr.crave_lab_backend.model.MenuItemVariant;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface MenuItemVariantRepo extends JpaRepository<MenuItemVariant, Long> {

    List<MenuItemVariant> findByItemIdOrderById(Long itemId);

    // Used when a request comes in with a variant's public uuid (e.g. adding it to an order).
    Optional<MenuItemVariant> findByUuid(UUID uuid);
}

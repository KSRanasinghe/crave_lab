package com.ksr.crave_lab_backend.repo;

import com.ksr.crave_lab_backend.model.MenuItem;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface MenuItemRepo extends JpaRepository<MenuItem, Long> {

    List<MenuItem> findByCategoryId(Long categoryId, Sort sort);

    // Used when a request comes in with a menu item's public uuid.
    Optional<MenuItem> findByUuid(UUID uuid);

    // Only the items customers can see.
    @Query("select m from MenuItem m where m.active=true and m.category.active=true")
    List<MenuItem> findAllActive(Sort sort);
}

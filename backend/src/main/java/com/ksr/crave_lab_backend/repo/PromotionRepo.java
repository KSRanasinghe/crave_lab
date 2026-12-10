package com.ksr.crave_lab_backend.repo;

import com.ksr.crave_lab_backend.model.Promotion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PromotionRepo extends JpaRepository<Promotion, Long> {

    List<Promotion> findByActiveTrue();

    // Used when a request comes in with a promotion's public uuid.
    Optional<Promotion> findByUuid(UUID uuid);
}

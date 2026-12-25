package com.ksr.crave_lab_backend.repo;

import com.ksr.crave_lab_backend.model.RestaurantSettings;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

// Only one row is ever expected to exist in this table (singleton settings row).
public interface RestaurantSettingsRepo extends JpaRepository<RestaurantSettings, Long> {

    Optional<RestaurantSettings> findFirstByOrderById();
}

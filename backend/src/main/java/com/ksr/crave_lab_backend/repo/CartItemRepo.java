package com.ksr.crave_lab_backend.repo;

import com.ksr.crave_lab_backend.model.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CartItemRepo extends JpaRepository<CartItem, Long> {

    List<CartItem> findByCustomerId(Long customerId);

    // Used when a request comes in with a cart item's public uuid (e.g. removing one item).
    Optional<CartItem> findByUuid(UUID uuid);
}

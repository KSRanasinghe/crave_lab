package com.ksr.crave_lab_backend.repo;

import com.ksr.crave_lab_backend.model.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface OrderItemRepo extends JpaRepository<OrderItem, Long> {

    List<OrderItem> findByOrderId(Long orderId);

    // Used when a request comes in with an order item's public uuid.
    Optional<OrderItem> findByUuid(UUID uuid);
}

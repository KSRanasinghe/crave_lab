package com.ksr.crave_lab_backend.repo;

import com.ksr.crave_lab_backend.model.Order;
import com.ksr.crave_lab_backend.model.enums.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface OrderRepo extends JpaRepository<Order, Long> {

    // Used for a customer's order history.
    List<Order> findByCustomerId(Long customerId);

    // Used by Kitchen/Cashier dashboards to filter orders by status.
    List<Order> findByStatus(OrderStatus status);

    // Used when a request comes in with an order's public uuid (e.g. order tracking page).
    Optional<Order> findByUuid(UUID uuid);

    // Used by Cashier's order search (see PRD 5.2) when the query isn't a plain order number.
    List<Order> findByCustomer_PhoneContainingOrCustomer_NameContainingIgnoreCase(String phone, String name);
}

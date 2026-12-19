package com.ksr.crave_lab_backend.repo;

import com.ksr.crave_lab_backend.model.Order;
import com.ksr.crave_lab_backend.model.enums.OrderStatus;
import com.ksr.crave_lab_backend.model.enums.OrderType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface OrderRepo extends JpaRepository<Order, Long> {

    // Looks up one order by its public uuid.
    Optional<Order> findByUuid(UUID uuid);

    // Cashier's order search: matches phone, first name or last name.
    @Query("SELECT o FROM Order o WHERE o.customer.customerPhone.phone LIKE CONCAT('%', :query, '%') " +
            "OR LOWER(o.customer.firstName) LIKE LOWER(CONCAT('%', :query, '%')) " +
            "OR LOWER(o.customer.lastName) LIKE LOWER(CONCAT('%', :query, '%')) " +
            "ORDER BY o.createdAt DESC")
    Page<Order> searchByCustomerPhoneOrName(@Param("query") String query, Pageable pageable);

    // Kitchen's queue: active orders, oldest first.
    List<Order> findByStatusInOrderByCreatedAtAsc(Collection<OrderStatus> statuses);

    // Kitchen's queue, filtered to Delivery or Pickup.
    List<Order> findByStatusInAndOrderTypeOrderByCreatedAtAsc(Collection<OrderStatus> statuses, OrderType orderType);

    // Super Admin/Cashier's order list, filtered by status.
    Page<Order> findByStatusIn(Collection<OrderStatus> statuses, Pageable pageable);

    // Same list, today's orders only.
    Page<Order> findByCreatedAtGreaterThanEqual(Instant from, Pageable pageable);

    // Same list, today's orders only, filtered by status too.
    Page<Order> findByStatusInAndCreatedAtGreaterThanEqual(Collection<OrderStatus> statuses, Instant from, Pageable pageable);
}

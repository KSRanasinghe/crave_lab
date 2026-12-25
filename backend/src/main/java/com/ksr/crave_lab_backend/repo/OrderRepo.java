package com.ksr.crave_lab_backend.repo;

import com.ksr.crave_lab_backend.model.Order;
import com.ksr.crave_lab_backend.model.enums.OrderStatus;
import com.ksr.crave_lab_backend.model.enums.OrderType;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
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

    // Same, but a second change to this order waits until the first one is saved.
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT o FROM Order o WHERE o.uuid = :uuid")
    Optional<Order> lockByUuid(@Param("uuid") UUID uuid);

    // Order search by any part of the customer's phone number, newest first.
    @Query("SELECT o FROM Order o WHERE o.customer.customerPhone.phone LIKE CONCAT('%', :phone, '%') ORDER BY o.createdAt DESC")
    Page<Order> searchByPhone(@Param("phone") String phone, Pageable pageable);

    // Orders still waiting for payment, oldest first.
    @Query("SELECT o FROM Payment p JOIN p.order o WHERE p.status = PENDING ORDER BY o.createdAt")
    Page<Order> findUnpaid(Pageable pageable);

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

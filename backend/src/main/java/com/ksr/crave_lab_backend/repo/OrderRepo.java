package com.ksr.crave_lab_backend.repo;

import com.ksr.crave_lab_backend.model.Order;
import com.ksr.crave_lab_backend.model.enums.OrderStatus;
import com.ksr.crave_lab_backend.model.enums.OrderType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Collection;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface OrderRepo extends JpaRepository<Order, Long> {

    // Used when a request comes in with an order's public uuid (e.g. order tracking page).
    Optional<Order> findByUuid(UUID uuid);

    // Used by Cashier's order search (see PRD 5.2) when the query isn't a plain
    // order number - matches against phone, first name or last name.
    // Explicit ORDER BY so paging is stable - Page can skip or repeat rows across
    // fetches without a deterministic sort.
    @Query("SELECT o FROM Order o WHERE o.customer.customerPhone.phone LIKE CONCAT('%', :query, '%') " +
            "OR LOWER(o.customer.firstName) LIKE LOWER(CONCAT('%', :query, '%')) " +
            "OR LOWER(o.customer.lastName) LIKE LOWER(CONCAT('%', :query, '%')) " +
            "ORDER BY o.createdAt DESC")
    Page<Order> searchByCustomerPhoneOrName(@Param("query") String query, Pageable pageable);

    // Kitchen's queue (see PRD 5.3): not-yet-handed-off orders, oldest first.
    List<Order> findByStatusInOrderByCreatedAtAsc(Collection<OrderStatus> statuses);

    // Super Admin/Cashier's order list (see PRD 5.1, 5.2), optionally filtered
    // to a set of statuses (e.g. "unfinished" vs "finished" orders).
    Page<Order> findByStatusIn(Collection<OrderStatus> statuses, Pageable pageable);

    List<Order> findByStatusInAndOrderTypeOrderByCreatedAtAsc(Collection<OrderStatus> statuses, OrderType orderType);
}

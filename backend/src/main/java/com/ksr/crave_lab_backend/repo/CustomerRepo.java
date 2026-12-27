package com.ksr.crave_lab_backend.repo;

import com.ksr.crave_lab_backend.model.Customer;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CustomerRepo extends JpaRepository<Customer, Long> {

    // Used when a request comes in with a customer's public uuid (e.g. from a URL or JWT).
    Optional<Customer> findByUuid(UUID uuid);

    // Other saves for the same customer wait until this one is finished.
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from Customer c where c.uuid = :uuid")
    Optional<Customer> findLocked(UUID uuid);

    // Cashier typing a phone number into the walk-in order form (see PRD
    // 5.2/5.5) - capped at 10, since this is for a dropdown, not a full search page.
    List<Customer> findTop10ByCustomerPhone_PhoneContainingOrderByCreatedAtDesc(String phone);
}

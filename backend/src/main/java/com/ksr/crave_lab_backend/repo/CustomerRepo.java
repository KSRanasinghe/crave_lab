package com.ksr.crave_lab_backend.repo;

import com.ksr.crave_lab_backend.model.Customer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface CustomerRepo extends JpaRepository<Customer, Long> {

    // Used to find a customer by email when sending/checking a magic link.
    Optional<Customer> findByEmail(String email);

    // Used by the walk-in order lookup (see PRD 5.5) - checked in this
    // order: an existing walk-in record first, then a real account.
    Optional<Customer> findByPhoneAndEmailIsNull(String phone);

    Optional<Customer> findByPhoneAndEmailIsNotNull(String phone);

    // Used when a request comes in with a customer's public uuid (e.g. from a URL or JWT).
    Optional<Customer> findByUuid(UUID uuid);
}

package com.ksr.crave_lab_backend.repo;

import com.ksr.crave_lab_backend.model.Payment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface PaymentRepo extends JpaRepository<Payment, Long> {

    Optional<Payment> findByOrderId(Long orderId);

    // Used when a request comes in with a payment's public uuid.
    Optional<Payment> findByUuid(UUID uuid);
}

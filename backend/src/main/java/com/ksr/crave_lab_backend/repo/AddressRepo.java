package com.ksr.crave_lab_backend.repo;

import com.ksr.crave_lab_backend.model.Address;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface AddressRepo extends JpaRepository<Address, Long> {

    List<Address> findByCustomerId(Long customerId);

    // The customer's primary address, if they have added one.
    @Query("select a from Address a where a.customer.uuid = :customerUuid and a.primary = true")
    Optional<Address> findPrimary(UUID customerUuid);

    // Used when a request comes in with an address's public uuid.
    Optional<Address> findByUuid(UUID uuid);
}

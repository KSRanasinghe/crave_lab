package com.ksr.crave_lab_backend.repo;

import com.ksr.crave_lab_backend.model.Address;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface AddressRepo extends JpaRepository<Address, Long> {

    // All addresses of a customer. The primary one is first, then the oldest.
    @Query("select a from Address a where a.customer.uuid = :customerUuid order by a.primary desc, a.id")
    List<Address> findByCustomer(UUID customerUuid);

    // The customer's primary address, if they have added one.
    @Query("select a from Address a where a.customer.uuid = :customerUuid and a.primary = true")
    Optional<Address> findPrimary(UUID customerUuid);

    // One address, only if it belongs to this customer.
    @Query("select a from Address a where a.uuid = :uuid and a.customer.uuid = :customerUuid")
    Optional<Address> findOwn(UUID uuid, UUID customerUuid);
}

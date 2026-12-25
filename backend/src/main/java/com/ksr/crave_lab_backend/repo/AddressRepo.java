package com.ksr.crave_lab_backend.repo;

import com.ksr.crave_lab_backend.model.Address;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface AddressRepo extends JpaRepository<Address, Long> {

    List<Address> findByCustomerId(Long customerId);

    // Used before checkout to check if the customer has a primary address set.
    Optional<Address> findByCustomerIdAndPrimaryTrue(Long customerId);

    // Used when a request comes in with an address's public uuid.
    Optional<Address> findByUuid(UUID uuid);
}

package com.ksr.crave_lab_backend.repo;

import com.ksr.crave_lab_backend.model.CustomerPhone;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CustomerPhoneRepo extends JpaRepository<CustomerPhone, Long> {

    // Used for both the walk-in lookup (see PRD 5.5) and the online
    // login/signup claim check (see PRD 3.1) - phone is unique, so this
    // is always a single indexed query.
    Optional<CustomerPhone> findByPhone(String phone);
}

package com.ksr.crave_lab_backend.repo;

import com.ksr.crave_lab_backend.model.OtpVerification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface OtpVerificationRepo extends JpaRepository<OtpVerification, Long> {

    // Used to check the lockout cooldown and to find the active code to
    // verify against (see PRD 3.1) - the latest unused one for this phone.
    Optional<OtpVerification> findFirstByPhoneAndUsedFalseOrderByCreatedAtDesc(String phone);
}

package com.ksr.crave_lab_backend.repo;

import com.ksr.crave_lab_backend.model.OtpVerification;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;

import java.util.Optional;

public interface OtpVerificationRepo extends JpaRepository<OtpVerification, Long> {

    // The newest unused code. Locked, so guesses sent together are counted one by one.
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<OtpVerification> findFirstByPhoneAndUsedFalseOrderByCreatedAtDesc(String phone);
}

package com.ksr.crave_lab_backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.ColumnDefault;

import java.time.Instant;

// A one-time 6-digit code sent to a phone number (see PRD 3.1) - used for
// login/signup, and for verifying a new number when a customer changes it.
// Not tied to a Customer, since on login/signup we don't know yet whether
// that phone belongs to anyone - lookup happens after verification succeeds.
//
// "code" is hashed (same PasswordEncoder used for staff passwords), never
// stored in plain text. "used" is set to true the moment verification
// succeeds, so a code can't be reused. After 3 failed attempts, no new OTP
// can be requested for this phone until expiresAt passes (see PRD 3.1) -
// a temporary, self-clearing lockout with no separate "locked" field needed.
@Getter
@Setter
@Entity
@Table(name = "otp_verifications")
public class OtpVerification extends BaseEntity {

    @Column(nullable = false)
    private String phone;

    @Column(nullable = false)
    private String code;

    @Column(nullable = false)
    private Instant expiresAt;

    @Column(nullable = false)
    private int attemptCount = 0;

    @Column(nullable = false)
    private boolean used = false;

    // How many codes were sent in a row. The default is for rows made before this column.
    @ColumnDefault("0")
    @Column(nullable = false)
    private int sentCount = 0;

    private Instant lastSentAt;
}

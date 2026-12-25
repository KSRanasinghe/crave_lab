package com.ksr.crave_lab_backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

// A customer's phone number (see PRD 5.5) - stored as E.164, e.g.
// "+94771234567". This is the actual identity/lookup key, kept separate
// from Customer so a phone-number search is a single indexed lookup here,
// not two queries against the customers table.
//
// hasLoginAccess is false for a walk-in-only record (Cashier recorded a
// name + phone, nobody has verified it) and true once someone verifies
// this exact number via OTP (see OtpVerification) - at that point it
// "becomes" their account, reusing the same Customer row.
@Getter
@Setter
@Entity
@Table(name = "customer_phones")
public class CustomerPhone extends BaseEntity {

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "customer_id", nullable = false, unique = true)
    private Customer customer;

    @Column(nullable = false, unique = true)
    private String phone;

    @Column(nullable = false)
    private boolean hasLoginAccess = false;
}

package com.ksr.crave_lab_backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

// A customer who browses/orders on the customer site, OR a walk-in
// customer that Cashier recorded for an in-person order (see PRD 5.2).
// No password here - login is by magic link only (see MagicLinkToken).
//
// email is optional at the database level, but required by the application
// when someone signs up for a real online account - a walk-in customer has
// no email at all, since they never get login access. Staying unique only
// when set (Postgres allows multiple NULLs in a unique column).
@Getter
@Setter
@Entity
@Table(name = "customers")
public class Customer extends BaseEntity {

    @Column(unique = true)
    private String email;

    private String name;

    private String phone;
}

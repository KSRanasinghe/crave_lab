package com.ksr.crave_lab_backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

// A customer who browses/orders on the customer site.
// No password here - login is by magic link only (see MagicLinkToken).
@Getter
@Setter
@Entity
@Table(name = "customers")
public class Customer extends BaseEntity {

    @Column(nullable = false, unique = true)
    private String email;

    private String name;

    private String phone;
}

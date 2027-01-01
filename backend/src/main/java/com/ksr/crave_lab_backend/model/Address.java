package com.ksr.crave_lab_backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.util.regex.Pattern;

// A saved address for a customer. One of these can be marked "primary"
// (required before placing a delivery order - see PRD 4.2 / 4.4).
@Getter
@Setter
@Entity
@Table(name = "addresses")
public class Address extends BaseEntity {

    // A letter that starts a word, so the "r" in "3rd" doesn't count.
    private static final Pattern FIRST_LETTER = Pattern.compile("(?<!\\w)\\p{L}");

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @Column(nullable = false)
    private String addressLine1;

    private String addressLine2;

    @Column(nullable = false)
    private String city;

    // Named "is_primary" in the database because "primary" is a reserved SQL keyword.
    @Column(name = "is_primary", nullable = false)
    private boolean primary;

    public void setAddressLine1(String addressLine1) {
        this.addressLine1 = FIRST_LETTER.matcher(addressLine1).replaceFirst(match -> match.group().toUpperCase());
    }

    public void setCity(String city) {
        this.city = FIRST_LETTER.matcher(city).replaceAll(match -> match.group().toUpperCase());
    }
}

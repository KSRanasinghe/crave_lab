package com.ksr.crave_lab_backend.model;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.util.regex.Pattern;

// A customer who browses/orders on the customer site, OR a walk-in
// customer that Cashier recorded for an in-person order (see PRD 5.2/5.5).
// No password here - login is by phone number + OTP only (see CustomerPhone,
// OtpVerification). The phone number itself lives in CustomerPhone, not here,
// since it's the identity/lookup key - this table only holds display info.
@Getter
@Setter
@Entity
@Table(name = "customers")
public class Customer extends BaseEntity {

    // The first letter of each word, also after a dot, ' or -
    private static final Pattern FIRST_LETTERS = Pattern.compile("(^|[\\s.'-])\\p{L}");

    private String title;

    private String firstName;

    private String lastName;

    // Optional, not unique - just contact info for receipts/notifications
    // (see PRD 4.6), never used for login or lookup.
    private String email;

    // Inverse side, read-only from here - lets other entities (e.g. Order)
    // reach this customer's phone for search, without a separate join query.
    @OneToOne(mappedBy = "customer", fetch = FetchType.LAZY)
    private CustomerPhone customerPhone;

    public void setFirstName(String firstName) {
        this.firstName = formatName(firstName);
    }

    public void setLastName(String lastName) {
        this.lastName = formatName(lastName);
    }

    private static String formatName(String name) {
        if (name == null) {
            return null;
        }
        String lowercase = name.trim().toLowerCase();
        return FIRST_LETTERS.matcher(lowercase).replaceAll(match -> match.group().toUpperCase());
    }
}

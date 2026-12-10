package com.ksr.crave_lab_backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import com.ksr.crave_lab_backend.model.enums.BackofficeRole;
import lombok.Getter;
import lombok.Setter;

// A staff login for the back office (Super Admin, Cashier or Kitchen).
// Uses a normal username + password, unlike the customer side (see PRD 3.2).
@Getter
@Setter
@Entity
@Table(name = "backoffice_users")
public class BackofficeUser extends BaseEntity {

    @Column(nullable = false, unique = true)
    private String username;

    @Column(nullable = false)
    private String passwordHash;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private BackofficeRole role;

    @Column(nullable = false)
    private boolean active = true;
}

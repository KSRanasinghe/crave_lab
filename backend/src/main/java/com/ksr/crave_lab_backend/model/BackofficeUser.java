package com.ksr.crave_lab_backend.model;

import org.hibernate.annotations.ColumnDefault;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import com.ksr.crave_lab_backend.model.enums.BackofficeRole;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

// A staff login for the back office (Super Admin, Cashier or Kitchen).
// Uses a normal username + password, unlike the customer side (see PRD 3.2).
//
// @NoArgsConstructor is required alongside @Builder - Hibernate needs a
// no-arg constructor to load rows from the database into an empty object
// before filling it in, separate from how we build a brand-new one in code.
// @AllArgsConstructor is what @Builder actually calls internally.
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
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

    @Builder.Default
    @Column(nullable = false)
    private boolean active = true;

    // Goes up by one to end every login this user already has.
    @Builder.Default
    @ColumnDefault("0")
    @Column(nullable = false)
    private int tokenVersion = 0;
}

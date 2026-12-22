package com.ksr.crave_lab_backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

// A JWT refresh token for a staff login (see PRD 3.3). On each use the
// old row is marked "revoked" and a new row is created ("rotation").
@Getter
@Setter
@Entity
@Table(name = "backoffice_refresh_tokens")
public class BackofficeRefreshToken extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "backoffice_user_id", nullable = false)
    private BackofficeUser backofficeUser;

    @Column(nullable = false, unique = true)
    private String token;

    @Column(nullable = false)
    private Instant expiresAt;

    @Column(nullable = false)
    private boolean revoked = false;
}

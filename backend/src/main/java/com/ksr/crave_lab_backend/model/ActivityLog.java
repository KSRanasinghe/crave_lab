package com.ksr.crave_lab_backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

// A simple record of "who did what", e.g. a Kitchen user moving an order
// to "Preparing". This is the ONLY place that tracks who changed what -
// no separate "updated by" field is kept on Order itself (see PRD 5.4).
@Getter
@Setter
@Entity
@Table(name = "activity_logs")
public class ActivityLog extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "backoffice_user_id", nullable = false)
    private BackofficeUser backofficeUser;

    // Short description of what happened, e.g. "Order #123 set to PREPARING".
    @Column(nullable = false)
    private String action;
}

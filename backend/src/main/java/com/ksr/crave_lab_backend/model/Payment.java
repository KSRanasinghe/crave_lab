package com.ksr.crave_lab_backend.model;

import com.ksr.crave_lab_backend.model.enums.PaymentMethod;
import com.ksr.crave_lab_backend.model.enums.PaymentStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;

// Payment for one order, via Stripe test/sandbox mode (see PRD 4.4).
// Indexed on (status, paid_at) for the revenue reports (see PRD 5.1), which
// filter and group by exactly those two columns.
@Getter
@Setter
@Entity
@Table(name = "payments", indexes = @Index(name = "idx_payments_status_paid_at", columnList = "status, paid_at"))
public class Payment extends BaseEntity {

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "order_id", nullable = false, unique = true)
    private Order order;

    @Column(nullable = false)
    private BigDecimal amount;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PaymentStatus status;

    @Enumerated(EnumType.STRING)
    private PaymentMethod paymentMethod;

    // The Stripe PaymentIntent id, so we can look this payment up on Stripe's side.
    private String stripePaymentIntentId;

    private Instant paidAt;
}

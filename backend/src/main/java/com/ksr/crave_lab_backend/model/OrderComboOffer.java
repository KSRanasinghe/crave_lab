package com.ksr.crave_lab_backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

// Records that a combo offer was sold on an order, at its price at the
// time of the order - later changes to the combo's price never change
// what a past order actually charged (see PRD 7). The combo's individual
// items are separately recorded as normal OrderItem rows, tagged with
// this same combo offer, so Kitchen sees normal dishes to prepare.
@Getter
@Setter
@Entity
@Table(name = "order_combo_offers")
public class OrderComboOffer extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "order_id", nullable = false)
    private Order order;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "combo_offer_id", nullable = false)
    private ComboOffer comboOffer;

    @Column(nullable = false)
    private int quantity;

    @Column(nullable = false)
    private BigDecimal unitPrice;
}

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

// One line item within a placed order - always a specific menu item
// variant, keeping its own copy of the price at the time of ordering so
// later menu price changes don't change the amount on past orders.
//
// comboOffer is set only when this line was exploded out of a combo
// offer purchase (see PRD 5.1, 7) - purely a tag for reporting; the
// combo's actual price is recorded once on OrderComboOffer, not here
// (unitPrice is zero for a combo-tagged row, since it was already paid
// for as part of the bundle).
@Getter
@Setter
@Entity
@Table(name = "order_items")
public class OrderItem extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "order_id", nullable = false)
    private Order order;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "menu_item_variant_id", nullable = false)
    private MenuItemVariant menuItemVariant;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "combo_offer_id")
    private ComboOffer comboOffer;

    @Column(nullable = false)
    private int quantity;

    @Column(nullable = false)
    private BigDecimal unitPrice;
}

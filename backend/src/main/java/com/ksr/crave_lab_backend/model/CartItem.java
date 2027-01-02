package com.ksr.crave_lab_backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

// One line in a customer's cart - either a menu item variant or a combo
// offer, never both (see PRD 4.3). There's no customization note: orders
// are made up of fixed menu item portions and combo offers only.
@Getter
@Setter
@Entity
@Table(name = "cart_items")
public class CartItem extends BaseEntity {

    // The most of one dish or combo a cart can have.
    public static final int MAX_QUANTITY = 10;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    // Exactly one of menuItemVariant / comboOffer is set per row.
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "menu_item_variant_id")
    private MenuItemVariant menuItemVariant;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "combo_offer_id")
    private ComboOffer comboOffer;

    @Column(nullable = false)
    private int quantity;
}

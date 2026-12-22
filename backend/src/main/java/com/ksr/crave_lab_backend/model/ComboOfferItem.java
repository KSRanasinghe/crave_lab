package com.ksr.crave_lab_backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

// One menu item variant inside a combo offer, and how many of it the
// bundle includes (see PRD 5.1).
@Getter
@Setter
@Entity
@Table(name = "combo_offer_items")
public class ComboOfferItem extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "combo_offer_id", nullable = false)
    private ComboOffer comboOffer;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "menu_item_variant_id", nullable = false)
    private MenuItemVariant menuItemVariant;

    @Column(nullable = false)
    private int quantity;
}

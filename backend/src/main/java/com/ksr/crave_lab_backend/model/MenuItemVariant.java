package com.ksr.crave_lab_backend.model;

import com.ksr.crave_lab_backend.model.enums.PortionType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

// One sellable size of a MenuItem, with its own price. Most items have
// exactly one variant (portionType NORMAL, isDefault true); an item with
// two portions has both NORMAL and LARGE, with LARGE marked default to
// nudge the upsell (see PRD 5.1).
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "menu_item_variants")
public class MenuItemVariant extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "item_id", nullable = false)
    private MenuItem item;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PortionType portionType;

    @Column(nullable = false)
    private BigDecimal price;

    @Builder.Default
    @Column(nullable = false)
    private boolean isDefault = false;
}

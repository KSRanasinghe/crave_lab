package com.ksr.crave_lab_backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalTime;

// Restaurant-wide settings, set by Super Admin (see PRD 5.1, 7).
// Only one row of this table should ever exist (a singleton settings row).
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "restaurant_settings")
public class RestaurantSettings extends BaseEntity {

    @Column(nullable = false)
    private BigDecimal deliveryFee;

    @Column(nullable = false)
    private BigDecimal minDeliveryOrderValue;

    private LocalTime openTime;

    private LocalTime closeTime;
}

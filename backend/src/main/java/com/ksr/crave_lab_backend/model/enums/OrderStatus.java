package com.ksr.crave_lab_backend.model.enums;

// Order status flow (see PRD section 4.5 / 5.4):
// Kitchen moves: PENDING -> PREPARING -> COMPLETED
// Then, depending on order type:
//   Delivery: OUT_FOR_DELIVERY -> DELIVERED   (set by Cashier)
//   Pickup:   READY_FOR_PICKUP -> PICKED_UP   (set by Cashier)
public enum OrderStatus {
    PENDING,
    PREPARING,
    COMPLETED,
    OUT_FOR_DELIVERY,
    DELIVERED,
    READY_FOR_PICKUP,
    PICKED_UP
}

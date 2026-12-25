package com.ksr.crave_lab_backend.service;

import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;

// Tells open staff screens that orders changed. They then load their data again through the normal API.
@Component
@RequiredArgsConstructor
public class OrderLiveUpdates {

    public static final String STAFF_ORDERS = "/topic/staff/orders";

    private final SimpMessagingTemplate messagingTemplate;

    public record OrdersChanged() {
    }

    // Waits until the order is saved, or sends right away if there is no transaction.
    @TransactionalEventListener(fallbackExecution = true)
    public void onOrdersChanged(OrdersChanged event) {
        messagingTemplate.convertAndSend(STAFF_ORDERS, "changed");
    }
}

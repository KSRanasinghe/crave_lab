package com.ksr.crave_lab_backend.dto;

import com.ksr.crave_lab_backend.model.enums.OrderStatus;
import com.ksr.crave_lab_backend.model.enums.OrderType;
import com.ksr.crave_lab_backend.model.enums.PaymentMethod;
import com.ksr.crave_lab_backend.model.enums.PaymentStatus;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Getter
@Builder
public class OrderResDto {
    private final UUID uuid;

    // The order's internal id, exposed here on purpose as a human-friendly
    // order number (e.g. for Cashier to search by, or print on a receipt) -
    // unlike most entities, an order's sequential number isn't sensitive.
    private final Long orderNumber;

    private final String customerName;
    private final String customerPhone;
    private final OrderType orderType;
    private final OrderStatus status;
    private final BigDecimal deliveryFee;
    private final BigDecimal totalAmount;
    private final PaymentStatus paymentStatus;
    private final PaymentMethod paymentMethod;
    private final List<OrderItemResDto> items;
    private final List<OrderComboOfferResDto> comboOffers;
    private final Instant createdAt;
}

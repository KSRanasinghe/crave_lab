package com.ksr.crave_lab_backend.service;

import com.ksr.crave_lab_backend.dto.MarkOrderPaidReqDto;
import com.ksr.crave_lab_backend.dto.OrderItemReqDto;
import com.ksr.crave_lab_backend.dto.WalkInOrderReqDto;
import com.ksr.crave_lab_backend.exception.InvalidOrderOperationException;
import com.ksr.crave_lab_backend.model.Category;
import com.ksr.crave_lab_backend.model.Customer;
import com.ksr.crave_lab_backend.model.CustomerPhone;
import com.ksr.crave_lab_backend.model.MenuItem;
import com.ksr.crave_lab_backend.model.MenuItemVariant;
import com.ksr.crave_lab_backend.model.Order;
import com.ksr.crave_lab_backend.model.Payment;
import com.ksr.crave_lab_backend.model.enums.OrderStatus;
import com.ksr.crave_lab_backend.model.enums.OrderType;
import com.ksr.crave_lab_backend.model.enums.PaymentMethod;
import com.ksr.crave_lab_backend.model.enums.PaymentStatus;
import com.ksr.crave_lab_backend.repo.ComboOfferItemRepo;
import com.ksr.crave_lab_backend.repo.ComboOfferRepo;
import com.ksr.crave_lab_backend.repo.MenuItemVariantRepo;
import com.ksr.crave_lab_backend.repo.OrderComboOfferRepo;
import com.ksr.crave_lab_backend.repo.OrderItemRepo;
import com.ksr.crave_lab_backend.repo.OrderRepo;
import com.ksr.crave_lab_backend.repo.PaymentRepo;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.context.ApplicationEventPublisher;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

class OrderServiceLiveUpdateTest {

    private static final UUID STAFF = UUID.randomUUID();

    private final OrderRepo orderRepo = mock(OrderRepo.class);
    private final PaymentRepo paymentRepo = mock(PaymentRepo.class);
    private final MenuItemVariantRepo variantRepo = mock(MenuItemVariantRepo.class);
    private final CustomerService customerService = mock(CustomerService.class);
    private final ApplicationEventPublisher events = mock(ApplicationEventPublisher.class);
    private final OrderService orderService = new OrderService(
            orderRepo, mock(OrderItemRepo.class), mock(OrderComboOfferRepo.class), paymentRepo, variantRepo,
            mock(ComboOfferRepo.class), mock(ComboOfferItemRepo.class), customerService, mock(ActivityLogService.class), events);

    private final Order order = new Order();
    private final Payment payment = new Payment();

    @BeforeEach
    void setUp() {
        Customer customer = new Customer();
        customer.setCustomerPhone(new CustomerPhone());
        order.setCustomer(customer);
        order.setOrderType(OrderType.PICKUP);
        order.setStatus(OrderStatus.PENDING);
        payment.setStatus(PaymentStatus.PENDING);

        when(orderRepo.lockByUuid(any())).thenReturn(Optional.of(order));
        when(paymentRepo.findByOrderId(any())).thenReturn(Optional.of(payment));
        when(customerService.findOrCreateWalkIn(any(), any(), any(), any())).thenReturn(customer);
    }

    @Test
    void newOrderSendsSignal() {
        MenuItem item = MenuItem.builder().name("Kottu").active(true).category(Category.builder().active(true).build()).build();
        when(variantRepo.findByUuid(any())).thenReturn(Optional.of(
                MenuItemVariant.builder().item(item).price(BigDecimal.TEN).build()));
        OrderItemReqDto line = new OrderItemReqDto();
        line.setQuantity(1);
        WalkInOrderReqDto request = new WalkInOrderReqDto();
        request.setItems(List.of(line));

        orderService.createWalkInOrder(request, STAFF);

        verifySignals(1);
    }

    @Test
    void paymentSendsSignal() {
        orderService.markOrderPaid(UUID.randomUUID(), cash(), STAFF);

        verifySignals(1);
    }

    @Test
    void everyPickupStepSendsSignal() {
        orderService.startPreparing(UUID.randomUUID(), STAFF);
        orderService.completeOrder(UUID.randomUUID(), STAFF);
        orderService.setReadyForPickup(UUID.randomUUID(), STAFF);
        orderService.setPickedUp(UUID.randomUUID(), STAFF);

        verifySignals(4);
    }

    @Test
    void everyDeliveryStepSendsSignal() {
        order.setOrderType(OrderType.DELIVERY);
        order.setStatus(OrderStatus.COMPLETED);

        orderService.setOutForDelivery(UUID.randomUUID(), STAFF);
        orderService.setDelivered(UUID.randomUUID(), STAFF);

        verifySignals(2);
    }

    @Test
    void refusedActionsSendNothing() {
        payment.setStatus(PaymentStatus.SUCCEEDED);

        assertThatThrownBy(() -> orderService.markOrderPaid(UUID.randomUUID(), cash(), STAFF))
                .isInstanceOf(InvalidOrderOperationException.class);
        assertThatThrownBy(() -> orderService.completeOrder(UUID.randomUUID(), STAFF))
                .isInstanceOf(InvalidOrderOperationException.class);
        verifyNoInteractions(events);
    }

    private MarkOrderPaidReqDto cash() {
        MarkOrderPaidReqDto request = new MarkOrderPaidReqDto();
        request.setPaymentMethod(PaymentMethod.CASH);
        return request;
    }

    private void verifySignals(int count) {
        verify(events, times(count)).publishEvent(new OrderLiveUpdates.OrdersChanged());
    }
}

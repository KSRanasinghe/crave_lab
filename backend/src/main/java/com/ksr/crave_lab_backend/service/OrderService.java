package com.ksr.crave_lab_backend.service;

import com.ksr.crave_lab_backend.dto.ComboOfferOrderReqDto;
import com.ksr.crave_lab_backend.dto.MarkOrderPaidReqDto;
import com.ksr.crave_lab_backend.dto.OrderComboOfferResDto;
import com.ksr.crave_lab_backend.dto.OrderItemReqDto;
import com.ksr.crave_lab_backend.dto.OrderItemResDto;
import com.ksr.crave_lab_backend.dto.OrderPageResDto;
import com.ksr.crave_lab_backend.dto.OrderResDto;
import com.ksr.crave_lab_backend.dto.WalkInOrderReqDto;
import com.ksr.crave_lab_backend.exception.InvalidOrderOperationException;
import com.ksr.crave_lab_backend.exception.ResourceNotFoundException;
import com.ksr.crave_lab_backend.model.ComboOffer;
import com.ksr.crave_lab_backend.model.ComboOfferItem;
import com.ksr.crave_lab_backend.model.Customer;
import com.ksr.crave_lab_backend.model.MenuItemVariant;
import com.ksr.crave_lab_backend.model.Order;
import com.ksr.crave_lab_backend.model.OrderComboOffer;
import com.ksr.crave_lab_backend.model.OrderItem;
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
import com.ksr.crave_lab_backend.util.PaginationUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

// Cashier placing and managing orders (see PRD 5.2).
@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepo orderRepo;
    private final OrderItemRepo orderItemRepo;
    private final OrderComboOfferRepo orderComboOfferRepo;
    private final PaymentRepo paymentRepo;
    private final MenuItemVariantRepo menuItemVariantRepo;
    private final ComboOfferRepo comboOfferRepo;
    private final ComboOfferItemRepo comboOfferItemRepo;
    private final CustomerService customerService;
    private final ActivityLogService activityLogService;
    private final ApplicationEventPublisher events;

    // A walk-in order is always Pickup - a customer standing at the counter
    // was never going to be delivered to (see PRD 5.5). Cashier can add
    // both individual menu item portions and combo offers, same as an
    // online customer's cart (see PRD 5.2).
    //
    // @Transactional: if any line turns out to be invalid partway through,
    // the whole order (and anything already saved for it) must be rolled
    // back - otherwise an empty, orphaned order would be left behind.
    @Transactional
    public OrderResDto createWalkInOrder(WalkInOrderReqDto request, UUID currentUserUuid) {
        List<OrderItemReqDto> itemRequests = request.getItems() == null ? List.of() : request.getItems();
        List<ComboOfferOrderReqDto> comboRequests = request.getComboOffers() == null ? List.of() : request.getComboOffers();
        if (itemRequests.isEmpty() && comboRequests.isEmpty()) {
            throw new InvalidOrderOperationException("Order must contain at least one item or combo offer");
        }

        Customer customer = customerService.findOrCreateWalkIn(
                request.getCustomerTitle(), request.getCustomerFirstName(), request.getCustomerLastName(), request.getCustomerPhone());

        Order order = new Order();
        order.setCustomer(customer);
        order.setOrderType(OrderType.PICKUP);
        order.setStatus(OrderStatus.PENDING);
        order.setDeliveryFee(BigDecimal.ZERO);
        order.setTotalAmount(BigDecimal.ZERO);
        orderRepo.save(order);

        BigDecimal total = BigDecimal.ZERO;
        for (OrderItemReqDto itemReq : itemRequests) {
            total = total.add(addStandaloneItem(order, itemReq));
        }
        for (ComboOfferOrderReqDto comboReq : comboRequests) {
            total = total.add(addComboOffer(order, comboReq));
        }

        // A price changed after the screen loaded, so let the Cashier check the new total first.
        if (request.getExpectedTotal() != null && request.getExpectedTotal().compareTo(total) != 0) {
            throw new InvalidOrderOperationException("Prices have changed. Please check the new total.");
        }

        order.setTotalAmount(total);
        orderRepo.save(order);

        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setAmount(total);
        payment.setStatus(PaymentStatus.PENDING);
        paymentRepo.save(payment);

        activityLogService.log(currentUserUuid, "Placed walk-in order #" + order.getId() + " for " + fullName(customer));
        events.publishEvent(new OrderLiveUpdates.OrdersChanged());

        return toResDto(order);
    }

    // Adds one menu item variant line, returning what it adds to the total.
    private BigDecimal addStandaloneItem(Order order, OrderItemReqDto itemReq) {
        MenuItemVariant variant = menuItemVariantRepo.findByUuid(itemReq.getMenuItemVariantUuid())
                .orElseThrow(() -> new ResourceNotFoundException("Menu item not found"));
        if (!variant.getItem().isActive() || !variant.getItem().getCategory().isActive()) {
            throw new InvalidOrderOperationException("\"" + variant.getItem().getName() + "\" is not available right now");
        }

        OrderItem item = new OrderItem();
        item.setOrder(order);
        item.setMenuItemVariant(variant);
        item.setQuantity(itemReq.getQuantity());
        item.setUnitPrice(variant.getPrice());
        orderItemRepo.save(item);

        return variant.getPrice().multiply(BigDecimal.valueOf(itemReq.getQuantity()));
    }

    // Records the combo offer sold (at its current price) and "explodes"
    // it into normal OrderItem rows for each of its items, so Kitchen sees
    // ordinary dishes to prepare - no combo-specific logic there (see PRD
    // 5.1, 5.3, 7). Those exploded rows have unitPrice zero: the combo's
    // price already covers them, recorded once on OrderComboOffer.
    private BigDecimal addComboOffer(Order order, ComboOfferOrderReqDto comboReq) {
        ComboOffer comboOffer = comboOfferRepo.findByUuid(comboReq.getComboOfferUuid())
                .orElseThrow(() -> new ResourceNotFoundException("Combo offer not found"));
        if (!comboOffer.isActive()) {
            throw new InvalidOrderOperationException("\"" + comboOffer.getName() + "\" is not available right now");
        }

        OrderComboOffer orderComboOffer = new OrderComboOffer();
        orderComboOffer.setOrder(order);
        orderComboOffer.setComboOffer(comboOffer);
        orderComboOffer.setQuantity(comboReq.getQuantity());
        orderComboOffer.setUnitPrice(comboOffer.getPrice());
        orderComboOfferRepo.save(orderComboOffer);

        for (ComboOfferItem comboItem : comboOfferItemRepo.findByComboOfferId(comboOffer.getId())) {
            OrderItem item = new OrderItem();
            item.setOrder(order);
            item.setMenuItemVariant(comboItem.getMenuItemVariant());
            item.setComboOffer(comboOffer);
            item.setQuantity(comboItem.getQuantity() * comboReq.getQuantity());
            item.setUnitPrice(BigDecimal.ZERO);
            orderItemRepo.save(item);
        }

        return comboOffer.getPrice().multiply(BigDecimal.valueOf(comboReq.getQuantity()));
    }

    // Lists orders. All filters are optional, and unpaidOnly is used on its own.
    public OrderPageResDto listOrders(List<OrderStatus> statuses, boolean todayOnly, boolean unpaidOnly, boolean oldestFirst,
                                      int page, int size) {
        // Needs payment: oldest first.
        if (unpaidOnly) return toPageResDto(orderRepo.findUnpaid(PaginationUtil.of(page, size)));

        // Everything else: newest first, unless asked for the oldest.
        var pageable = PaginationUtil.of(page, size, Sort.by(oldestFirst ? Sort.Direction.ASC : Sort.Direction.DESC, "createdAt"));
        boolean hasStatuses = statuses != null && !statuses.isEmpty();

        Page<Order> result;
        if (todayOnly && hasStatuses) {
            result = orderRepo.findByStatusInAndCreatedAtGreaterThanEqual(statuses, startOfToday(), pageable);
        } else if (todayOnly) {
            result = orderRepo.findByCreatedAtGreaterThanEqual(startOfToday(), pageable);
        } else if (hasStatuses) {
            result = orderRepo.findByStatusIn(statuses, pageable);
        } else {
            result = orderRepo.findAll(pageable);
        }
        return toPageResDto(result);
    }

    // Kitchen's queue: orders still awaiting prep, oldest first.
    public List<OrderResDto> listKitchenQueue(OrderType orderTypeFilter) {
        List<OrderStatus> activeStatuses = List.of(OrderStatus.PENDING, OrderStatus.PREPARING);
        List<Order> orders = orderTypeFilter == null
                ? orderRepo.findByStatusInOrderByCreatedAtAsc(activeStatuses)
                : orderRepo.findByStatusInAndOrderTypeOrderByCreatedAtAsc(activeStatuses, orderTypeFilter);
        return orders.stream().map(this::toResDto).toList();
    }

    // Midnight today, in the server's own timezone.
    private Instant startOfToday() {
        return LocalDate.now().atStartOfDay(ZoneId.systemDefault()).toInstant();
    }

    public OrderResDto getOrder(UUID uuid) {
        return toResDto(findByUuid(uuid));
    }

    // Search by exact order number, or by any part of the phone number (see PRD 5.2).
    public OrderPageResDto searchOrders(Long orderNumber, String phone, int page, int size) {
        if ((orderNumber == null) == (phone == null)) {
            throw new InvalidOrderOperationException("Search by either order number or phone number");
        }

        if (orderNumber != null) {
            List<Order> match = orderRepo.findById(orderNumber).stream().toList();
            return toPageResDto(new PageImpl<>(match, PaginationUtil.of(0, 1), match.size()));
        }

        // Phones are saved as +94..., so spaces and the first 0 never match.
        String digits = phone.replaceAll("[^0-9]", "").replaceFirst("^0", "");
        if (digits.isEmpty()) {
            throw new InvalidOrderOperationException("Phone number must contain digits");
        }
        return toPageResDto(orderRepo.searchByPhone(digits, PaginationUtil.of(page, size)));
    }

    private OrderPageResDto toPageResDto(Page<Order> result) {
        return OrderPageResDto.builder()
                .entries(result.getContent().stream().map(this::toResDto).toList())
                .page(result.getNumber())
                .totalPages(result.getTotalPages())
                .totalElements(result.getTotalElements())
                .build();
    }

    @Transactional
    public OrderResDto markOrderPaid(UUID orderUuid, MarkOrderPaidReqDto request, UUID currentUserUuid) {
        if (request.getPaymentMethod() == PaymentMethod.ONLINE) {
            throw new InvalidOrderOperationException("A walk-in order can only be marked paid as Cash or Card");
        }

        Order order = lockByUuid(orderUuid);
        Payment payment = paymentRepo.findByOrderId(order.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found for this order"));
        if (payment.getStatus() == PaymentStatus.SUCCEEDED) {
            throw new InvalidOrderOperationException("Order is already paid");
        }

        payment.setStatus(PaymentStatus.SUCCEEDED);
        payment.setPaymentMethod(request.getPaymentMethod());
        payment.setPaidAt(Instant.now());
        paymentRepo.save(payment);

        activityLogService.log(currentUserUuid, "Marked order #" + order.getId() + " as paid (" + request.getPaymentMethod() + ")");
        events.publishEvent(new OrderLiveUpdates.OrdersChanged());

        return toResDto(order);
    }

    @Transactional
    public OrderResDto setOutForDelivery(UUID uuid, UUID currentUserUuid) {
        return transitionStatus(uuid, OrderType.DELIVERY, OrderStatus.COMPLETED, OrderStatus.OUT_FOR_DELIVERY, currentUserUuid);
    }

    @Transactional
    public OrderResDto setDelivered(UUID uuid, UUID currentUserUuid) {
        return transitionStatus(uuid, OrderType.DELIVERY, OrderStatus.OUT_FOR_DELIVERY, OrderStatus.DELIVERED, currentUserUuid);
    }

    @Transactional
    public OrderResDto setReadyForPickup(UUID uuid, UUID currentUserUuid) {
        return transitionStatus(uuid, OrderType.PICKUP, OrderStatus.COMPLETED, OrderStatus.READY_FOR_PICKUP, currentUserUuid);
    }

    @Transactional
    public OrderResDto setPickedUp(UUID uuid, UUID currentUserUuid) {
        return transitionStatus(uuid, OrderType.PICKUP, OrderStatus.READY_FOR_PICKUP, OrderStatus.PICKED_UP, currentUserUuid);
    }

    @Transactional
    public OrderResDto startPreparing(UUID uuid, UUID currentUserUuid) {
        return transitionStatus(uuid, null, OrderStatus.PENDING, OrderStatus.PREPARING, currentUserUuid);
    }

    @Transactional
    public OrderResDto completeOrder(UUID uuid, UUID currentUserUuid) {
        return transitionStatus(uuid, null, OrderStatus.PREPARING, OrderStatus.COMPLETED, currentUserUuid);
    }

    private OrderResDto transitionStatus(UUID uuid, OrderType requiredType, OrderStatus requiredCurrentStatus,
                                          OrderStatus newStatus, UUID currentUserUuid) {
        Order order = lockByUuid(uuid);
        if (requiredType != null && order.getOrderType() != requiredType) {
            throw new InvalidOrderOperationException("This action only applies to " + requiredType + " orders");
        }
        if (order.getStatus() != requiredCurrentStatus) {
            throw new InvalidOrderOperationException(
                    "Order must be " + requiredCurrentStatus + " for this action, but is " + order.getStatus());
        }

        order.setStatus(newStatus);
        orderRepo.save(order);
        activityLogService.log(currentUserUuid, "Order #" + order.getId() + " set to " + newStatus);
        events.publishEvent(new OrderLiveUpdates.OrdersChanged());

        return toResDto(order);
    }

    // Used before changing an order, so two clicks at the same moment can't both count.
    private Order lockByUuid(UUID uuid) {
        return orderRepo.lockByUuid(uuid)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
    }

    private Order findByUuid(UUID uuid) {
        return orderRepo.findByUuid(uuid)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
    }

    // Joins title/first/last name, skipping any that are blank.
    private String fullName(Customer customer) {
        return java.util.stream.Stream.of(customer.getTitle(), customer.getFirstName(), customer.getLastName())
                .filter(part -> part != null && !part.isBlank())
                .reduce((a, b) -> a + " " + b)
                .orElse(null);
    }

    private OrderResDto toResDto(Order order) {
        List<OrderItem> items = orderItemRepo.findByOrderId(order.getId());
        List<OrderComboOffer> comboOffers = orderComboOfferRepo.findByOrderId(order.getId());
        Payment payment = paymentRepo.findByOrderId(order.getId()).orElse(null);

        return OrderResDto.builder()
                .uuid(order.getUuid())
                .orderNumber(order.getId())
                .customerName(fullName(order.getCustomer()))
                .customerPhone(order.getCustomer().getCustomerPhone().getPhone())
                .orderType(order.getOrderType())
                .status(order.getStatus())
                .deliveryFee(order.getDeliveryFee())
                .totalAmount(order.getTotalAmount())
                .paymentStatus(payment != null ? payment.getStatus() : null)
                .paymentMethod(payment != null ? payment.getPaymentMethod() : null)
                .items(toItemResDtos(items))
                .comboOffers(toComboOfferResDtos(comboOffers))
                .createdAt(order.getCreatedAt())
                .build();
    }

    private List<OrderItemResDto> toItemResDtos(List<OrderItem> items) {
        List<OrderItemResDto> result = new ArrayList<>();
        for (OrderItem item : items) {
            result.add(OrderItemResDto.builder()
                    .menuItemName(item.getMenuItemVariant().getItem().getName())
                    .portionType(item.getMenuItemVariant().getPortionType())
                    .quantity(item.getQuantity())
                    .unitPrice(item.getUnitPrice())
                    .build());
        }
        return result;
    }

    private List<OrderComboOfferResDto> toComboOfferResDtos(List<OrderComboOffer> comboOffers) {
        List<OrderComboOfferResDto> result = new ArrayList<>();
        for (OrderComboOffer comboOffer : comboOffers) {
            result.add(OrderComboOfferResDto.builder()
                    .comboOfferName(comboOffer.getComboOffer().getName())
                    .quantity(comboOffer.getQuantity())
                    .unitPrice(comboOffer.getUnitPrice())
                    .build());
        }
        return result;
    }
}

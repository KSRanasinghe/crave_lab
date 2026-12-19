package com.ksr.crave_lab_backend.service;

import com.ksr.crave_lab_backend.dto.MarkOrderPaidReqDto;
import com.ksr.crave_lab_backend.dto.OrderItemReqDto;
import com.ksr.crave_lab_backend.dto.OrderItemResDto;
import com.ksr.crave_lab_backend.dto.OrderPageResDto;
import com.ksr.crave_lab_backend.dto.OrderResDto;
import com.ksr.crave_lab_backend.dto.WalkInOrderReqDto;
import com.ksr.crave_lab_backend.exception.InvalidOrderOperationException;
import com.ksr.crave_lab_backend.exception.ResourceNotFoundException;
import com.ksr.crave_lab_backend.model.Customer;
import com.ksr.crave_lab_backend.model.MenuItem;
import com.ksr.crave_lab_backend.model.Order;
import com.ksr.crave_lab_backend.model.OrderItem;
import com.ksr.crave_lab_backend.model.Payment;
import com.ksr.crave_lab_backend.model.enums.OrderStatus;
import com.ksr.crave_lab_backend.model.enums.OrderType;
import com.ksr.crave_lab_backend.model.enums.PaymentMethod;
import com.ksr.crave_lab_backend.model.enums.PaymentStatus;
import com.ksr.crave_lab_backend.repo.MenuItemRepo;
import com.ksr.crave_lab_backend.repo.OrderItemRepo;
import com.ksr.crave_lab_backend.repo.OrderRepo;
import com.ksr.crave_lab_backend.repo.PaymentRepo;
import com.ksr.crave_lab_backend.util.PaginationUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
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
    private final PaymentRepo paymentRepo;
    private final MenuItemRepo menuItemRepo;
    private final CustomerService customerService;
    private final ActivityLogService activityLogService;

    // A walk-in order is always Pickup - a customer standing at the counter
    // was never going to be delivered to (see PRD 5.5).
    //
    // @Transactional: if any item turns out to be invalid partway through,
    // the whole order (and any items/payment already saved for it) must be
    // rolled back - otherwise an empty, orphaned order would be left behind.
    @Transactional
    public OrderResDto createWalkInOrder(WalkInOrderReqDto request, UUID currentUserUuid) {
        Customer customer = customerService.findOrCreateWalkIn(
                request.getCustomerTitle(), request.getCustomerName(), request.getCustomerPhone());

        Order order = new Order();
        order.setCustomer(customer);
        order.setOrderType(OrderType.PICKUP);
        order.setStatus(OrderStatus.PENDING);
        order.setDeliveryFee(BigDecimal.ZERO);
        order.setTotalAmount(BigDecimal.ZERO);
        orderRepo.save(order);

        BigDecimal total = BigDecimal.ZERO;
        for (OrderItemReqDto itemReq : request.getItems()) {
            MenuItem menuItem = menuItemRepo.findByUuid(itemReq.getMenuItemUuid())
                    .orElseThrow(() -> new ResourceNotFoundException("Menu item not found"));
            if (!menuItem.isActive() || !menuItem.isInStock()) {
                throw new InvalidOrderOperationException("\"" + menuItem.getName() + "\" is not available right now");
            }

            OrderItem item = new OrderItem();
            item.setOrder(order);
            item.setMenuItem(menuItem);
            item.setQuantity(itemReq.getQuantity());
            item.setUnitPrice(menuItem.getPrice());
            item.setNote(itemReq.getNote());
            orderItemRepo.save(item);

            total = total.add(menuItem.getPrice().multiply(BigDecimal.valueOf(itemReq.getQuantity())));
        }

        order.setTotalAmount(total);
        orderRepo.save(order);

        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setAmount(total);
        payment.setStatus(PaymentStatus.PENDING);
        paymentRepo.save(payment);

        activityLogService.log(currentUserUuid, "Placed walk-in order #" + order.getId() + " for " + fullName(customer));

        return toResDto(order);
    }

    // Lists orders. statuses and todayOnly are both optional filters.
    public OrderPageResDto listOrders(List<OrderStatus> statuses, boolean todayOnly, int page, int size) {
        var pageable = PaginationUtil.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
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

    // Tries the query as an order number first, otherwise searches by
    // customer name/phone (see PRD 5.2).
    public OrderPageResDto searchOrders(String query, int page, int size) {
        String trimmed = query.trim();
        try {
            long orderNumber = Long.parseLong(trimmed);
            List<OrderResDto> match = orderRepo.findById(orderNumber)
                    .map(order -> List.of(toResDto(order)))
                    .orElse(List.of());
            return OrderPageResDto.builder()
                    .entries(match)
                    .page(0)
                    .totalPages(match.isEmpty() ? 0 : 1)
                    .totalElements(match.size())
                    .build();
        } catch (NumberFormatException notAnOrderNumber) {
            Page<Order> result = orderRepo.searchByCustomerPhoneOrName(trimmed, PaginationUtil.of(page, size));
            return toPageResDto(result);
        }
    }

    private OrderPageResDto toPageResDto(Page<Order> result) {
        return OrderPageResDto.builder()
                .entries(result.getContent().stream().map(this::toResDto).toList())
                .page(result.getNumber())
                .totalPages(result.getTotalPages())
                .totalElements(result.getTotalElements())
                .build();
    }

    public OrderResDto markOrderPaid(UUID orderUuid, MarkOrderPaidReqDto request, UUID currentUserUuid) {
        if (request.getPaymentMethod() == PaymentMethod.ONLINE) {
            throw new InvalidOrderOperationException("A walk-in order can only be marked paid as Cash or Card");
        }

        Order order = findByUuid(orderUuid);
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

        return toResDto(order);
    }

    public OrderResDto setOutForDelivery(UUID uuid, UUID currentUserUuid) {
        return transitionStatus(uuid, OrderType.DELIVERY, OrderStatus.COMPLETED, OrderStatus.OUT_FOR_DELIVERY, currentUserUuid);
    }

    public OrderResDto setDelivered(UUID uuid, UUID currentUserUuid) {
        return transitionStatus(uuid, OrderType.DELIVERY, OrderStatus.OUT_FOR_DELIVERY, OrderStatus.DELIVERED, currentUserUuid);
    }

    public OrderResDto setReadyForPickup(UUID uuid, UUID currentUserUuid) {
        return transitionStatus(uuid, OrderType.PICKUP, OrderStatus.COMPLETED, OrderStatus.READY_FOR_PICKUP, currentUserUuid);
    }

    public OrderResDto setPickedUp(UUID uuid, UUID currentUserUuid) {
        return transitionStatus(uuid, OrderType.PICKUP, OrderStatus.READY_FOR_PICKUP, OrderStatus.PICKED_UP, currentUserUuid);
    }

    public OrderResDto startPreparing(UUID uuid, UUID currentUserUuid) {
        return transitionStatus(uuid, null, OrderStatus.PENDING, OrderStatus.PREPARING, currentUserUuid);
    }

    public OrderResDto completeOrder(UUID uuid, UUID currentUserUuid) {
        return transitionStatus(uuid, null, OrderStatus.PREPARING, OrderStatus.COMPLETED, currentUserUuid);
    }

    private OrderResDto transitionStatus(UUID uuid, OrderType requiredType, OrderStatus requiredCurrentStatus,
                                          OrderStatus newStatus, UUID currentUserUuid) {
        Order order = findByUuid(uuid);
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

        return toResDto(order);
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
                .createdAt(order.getCreatedAt())
                .build();
    }

    private List<OrderItemResDto> toItemResDtos(List<OrderItem> items) {
        List<OrderItemResDto> result = new ArrayList<>();
        for (OrderItem item : items) {
            result.add(OrderItemResDto.builder()
                    .menuItemName(item.getMenuItem().getName())
                    .quantity(item.getQuantity())
                    .unitPrice(item.getUnitPrice())
                    .note(item.getNote())
                    .build());
        }
        return result;
    }
}

package com.ksr.crave_lab_backend.controller;

import com.ksr.crave_lab_backend.dto.MarkOrderPaidReqDto;
import com.ksr.crave_lab_backend.dto.OrderPageResDto;
import com.ksr.crave_lab_backend.dto.OrderResDto;
import com.ksr.crave_lab_backend.dto.WalkInOrderReqDto;
import com.ksr.crave_lab_backend.model.enums.OrderStatus;
import com.ksr.crave_lab_backend.model.enums.OrderType;
import com.ksr.crave_lab_backend.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

// Viewing/searching orders is both Cashier's (5.2) and Super Admin's (5.1)
// job. Creating or changing an order is Cashier's job only
@RestController
@RequestMapping("/api/backoffice/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @PostMapping("/walk-in")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('CASHIER')")
    public OrderResDto createWalkInOrder(@Valid @RequestBody WalkInOrderReqDto request, Authentication authentication) {
        return orderService.createWalkInOrder(request, currentUserUuid(authentication));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('CASHIER', 'SUPER_ADMIN', 'KITCHEN')")
    public OrderPageResDto listOrders(
            @RequestParam(required = false) List<OrderStatus> status,
            @RequestParam(defaultValue = "false") boolean todayOnly,
            @RequestParam(defaultValue = "false") boolean unpaidOnly,
            @RequestParam(defaultValue = "false") boolean oldestFirst,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return orderService.listOrders(status, todayOnly, unpaidOnly, oldestFirst, page, size);
    }

    @GetMapping("/search")
    @PreAuthorize("hasAnyRole('CASHIER', 'SUPER_ADMIN')")
    public OrderPageResDto searchOrders(
            @RequestParam(required = false) Long orderNumber,
            @RequestParam(required = false) String phone,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return orderService.searchOrders(orderNumber, phone, page, size);
    }

    // Kitchen's queue, oldest first, optionally filtered to Delivery vs Pickup (see PRD 5.3).
    @GetMapping("/kitchen-queue")
    @PreAuthorize("hasRole('KITCHEN')")
    public List<OrderResDto> listKitchenQueue(@RequestParam(required = false) OrderType orderType) {
        return orderService.listKitchenQueue(orderType);
    }

    @GetMapping("/{uuid}")
    @PreAuthorize("hasAnyRole('CASHIER', 'SUPER_ADMIN', 'KITCHEN')")
    public OrderResDto getOrder(@PathVariable UUID uuid) {
        return orderService.getOrder(uuid);
    }

    @PatchMapping("/{uuid}/mark-paid")
    @PreAuthorize("hasRole('CASHIER')")
    public OrderResDto markOrderPaid(@PathVariable UUID uuid, @Valid @RequestBody MarkOrderPaidReqDto request,
                                      Authentication authentication) {
        return orderService.markOrderPaid(uuid, request, currentUserUuid(authentication));
    }

    @PatchMapping("/{uuid}/out-for-delivery")
    @PreAuthorize("hasRole('CASHIER')")
    public OrderResDto setOutForDelivery(@PathVariable UUID uuid, Authentication authentication) {
        return orderService.setOutForDelivery(uuid, currentUserUuid(authentication));
    }

    @PatchMapping("/{uuid}/delivered")
    @PreAuthorize("hasRole('CASHIER')")
    public OrderResDto setDelivered(@PathVariable UUID uuid, Authentication authentication) {
        return orderService.setDelivered(uuid, currentUserUuid(authentication));
    }

    @PatchMapping("/{uuid}/ready-for-pickup")
    @PreAuthorize("hasRole('CASHIER')")
    public OrderResDto setReadyForPickup(@PathVariable UUID uuid, Authentication authentication) {
        return orderService.setReadyForPickup(uuid, currentUserUuid(authentication));
    }

    @PatchMapping("/{uuid}/picked-up")
    @PreAuthorize("hasRole('CASHIER')")
    public OrderResDto setPickedUp(@PathVariable UUID uuid, Authentication authentication) {
        return orderService.setPickedUp(uuid, currentUserUuid(authentication));
    }

    @PatchMapping("/{uuid}/start-preparing")
    @PreAuthorize("hasRole('KITCHEN')")
    public OrderResDto startPreparing(@PathVariable UUID uuid, Authentication authentication) {
        return orderService.startPreparing(uuid, currentUserUuid(authentication));
    }

    @PatchMapping("/{uuid}/complete")
    @PreAuthorize("hasRole('KITCHEN')")
    public OrderResDto completeOrder(@PathVariable UUID uuid, Authentication authentication) {
        return orderService.completeOrder(uuid, currentUserUuid(authentication));
    }

    // The JWT's subject (set in JwtAuthenticationFilter) is the logged-in user's public uuid.
    private UUID currentUserUuid(Authentication authentication) {
        return UUID.fromString(authentication.getName());
    }
}

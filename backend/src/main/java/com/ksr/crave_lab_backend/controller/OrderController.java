package com.ksr.crave_lab_backend.controller;

import com.ksr.crave_lab_backend.dto.MarkOrderPaidReqDto;
import com.ksr.crave_lab_backend.dto.OrderResDto;
import com.ksr.crave_lab_backend.dto.WalkInOrderReqDto;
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

// Cashier (and Super Admin, who can see everything Cashier can) managing
// orders (see PRD 5.2).
@RestController
@RequestMapping("/api/backoffice/orders")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('CASHIER', 'SUPER_ADMIN')")
public class OrderController {

    private final OrderService orderService;

    @PostMapping("/walk-in")
    @ResponseStatus(HttpStatus.CREATED)
    public OrderResDto createWalkInOrder(@Valid @RequestBody WalkInOrderReqDto request, Authentication authentication) {
        return orderService.createWalkInOrder(request, currentUserUuid(authentication));
    }

    @GetMapping
    public List<OrderResDto> listOrders() {
        return orderService.listOrders();
    }

    @GetMapping("/search")
    public List<OrderResDto> searchOrders(@RequestParam String query) {
        return orderService.searchOrders(query);
    }

    @PatchMapping("/{uuid}/mark-paid")
    public OrderResDto markOrderPaid(@PathVariable UUID uuid, @Valid @RequestBody MarkOrderPaidReqDto request,
                                      Authentication authentication) {
        return orderService.markOrderPaid(uuid, request, currentUserUuid(authentication));
    }

    @PatchMapping("/{uuid}/out-for-delivery")
    public OrderResDto setOutForDelivery(@PathVariable UUID uuid, Authentication authentication) {
        return orderService.setOutForDelivery(uuid, currentUserUuid(authentication));
    }

    @PatchMapping("/{uuid}/delivered")
    public OrderResDto setDelivered(@PathVariable UUID uuid, Authentication authentication) {
        return orderService.setDelivered(uuid, currentUserUuid(authentication));
    }

    @PatchMapping("/{uuid}/ready-for-pickup")
    public OrderResDto setReadyForPickup(@PathVariable UUID uuid, Authentication authentication) {
        return orderService.setReadyForPickup(uuid, currentUserUuid(authentication));
    }

    @PatchMapping("/{uuid}/picked-up")
    public OrderResDto setPickedUp(@PathVariable UUID uuid, Authentication authentication) {
        return orderService.setPickedUp(uuid, currentUserUuid(authentication));
    }

    // The JWT's subject (set in JwtAuthenticationFilter) is the logged-in user's public uuid.
    private UUID currentUserUuid(Authentication authentication) {
        return UUID.fromString(authentication.getName());
    }
}

package com.ksr.crave_lab_backend.controller;

import com.ksr.crave_lab_backend.dto.AddToCartReqDto;
import com.ksr.crave_lab_backend.dto.CartResDto;
import com.ksr.crave_lab_backend.dto.UpdateQuantityReqDto;
import com.ksr.crave_lab_backend.service.CartService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

// A logged-in customer's own cart (see PRD 4.3).
@RestController
@RequestMapping("/api/customer/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    @GetMapping
    public CartResDto getCart(Authentication authentication) {
        return cartService.getCart(customerUuid(authentication));
    }

    @PostMapping
    public CartResDto addToCart(@Valid @RequestBody AddToCartReqDto request, Authentication authentication) {
        return cartService.addToCart(customerUuid(authentication), request);
    }

    @PutMapping("/{uuid}")
    public CartResDto updateQuantity(@PathVariable UUID uuid, @Valid @RequestBody UpdateQuantityReqDto request, Authentication authentication) {
        return cartService.updateQuantity(customerUuid(authentication), uuid, request.getQuantity());
    }

    @DeleteMapping("/{uuid}")
    public CartResDto removeFromCart(@PathVariable UUID uuid, Authentication authentication) {
        return cartService.removeFromCart(customerUuid(authentication), uuid);
    }

    // The name is the customer's uuid, taken from their login token.
    private UUID customerUuid(Authentication authentication) {
        return UUID.fromString(authentication.getName());
    }
}

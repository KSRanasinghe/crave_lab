package com.ksr.crave_lab_backend.service;

import com.ksr.crave_lab_backend.dto.AddToCartReqDto;
import com.ksr.crave_lab_backend.dto.CartItemResDto;
import com.ksr.crave_lab_backend.dto.CartResDto;
import com.ksr.crave_lab_backend.exception.InvalidOrderOperationException;
import com.ksr.crave_lab_backend.exception.ResourceNotFoundException;
import com.ksr.crave_lab_backend.model.CartItem;
import com.ksr.crave_lab_backend.model.ComboOffer;
import com.ksr.crave_lab_backend.model.Customer;
import com.ksr.crave_lab_backend.model.MenuItem;
import com.ksr.crave_lab_backend.model.MenuItemVariant;
import com.ksr.crave_lab_backend.repo.CartItemRepo;
import com.ksr.crave_lab_backend.repo.ComboOfferRepo;
import com.ksr.crave_lab_backend.repo.CustomerRepo;
import com.ksr.crave_lab_backend.repo.MenuItemVariantRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

// A customer's cart (see PRD 4.3).
@Service
@RequiredArgsConstructor
public class CartService {

    private final CartItemRepo cartItemRepo;
    private final CustomerRepo customerRepo;
    private final MenuItemVariantRepo menuItemVariantRepo;
    private final ComboOfferRepo comboOfferRepo;

    @Transactional(readOnly = true)
    public CartResDto getCart(UUID customerUuid) {
        List<CartItemResDto> items = cartItemRepo.findByCustomer(customerUuid).stream()
                .map(this::toItemResDto)
                .toList();

        int itemCount = 0;
        BigDecimal total = BigDecimal.ZERO;
        for (CartItemResDto item : items) {
            if (item.isAvailable()) {
                itemCount += item.getQuantity();
                total = total.add(item.getLineTotal());
            }
        }

        return CartResDto.builder()
                .items(items)
                .itemCount(itemCount)
                .total(total)
                .build();
    }

    // The same dish size or combo again raises the quantity of its line.
    @Transactional
    public CartResDto addToCart(UUID customerUuid, AddToCartReqDto request) {
        boolean hasDish = request.getMenuItemVariantUuid() != null;
        boolean hasCombo = request.getComboOfferUuid() != null;
        if (hasDish == hasCombo) {
            throw new InvalidOrderOperationException("Choose one dish or one combo offer.");
        }

        Customer customer = lockCustomer(customerUuid);

        CartItem line = cartItemRepo.findSame(customerUuid, request.getMenuItemVariantUuid(), request.getComboOfferUuid())
                .orElseGet(() -> newLine(customer, request));
        if (!isAvailable(line)) {
            throw new InvalidOrderOperationException("Sorry, this is not available right now.");
        }

        int quantity = line.getQuantity() + request.getQuantity();
        if (quantity > CartItem.MAX_QUANTITY) {
            throw new InvalidOrderOperationException("You can add up to " + CartItem.MAX_QUANTITY + " of the same item.");
        }
        line.setQuantity(quantity);
        cartItemRepo.save(line);

        return getCart(customerUuid);
    }

    // Sets the quantity the customer chose. It doesn't add to the old one.
    @Transactional
    public CartResDto updateQuantity(UUID customerUuid, UUID lineUuid, int quantity) {
        lockCustomer(customerUuid);

        CartItem line = findLine(customerUuid, lineUuid);
        line.setQuantity(quantity);

        return getCart(customerUuid);
    }

    @Transactional
    public CartResDto removeFromCart(UUID customerUuid, UUID lineUuid) {
        lockCustomer(customerUuid);

        CartItem line = findLine(customerUuid, lineUuid);
        cartItemRepo.delete(line);

        return getCart(customerUuid);
    }

    // Requests for the same customer go one by one, so a double click can't make two lines.
    private Customer lockCustomer(UUID customerUuid) {
        return customerRepo.findLocked(customerUuid)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found."));
    }

    // Someone else's line is "not found" too.
    private CartItem findLine(UUID customerUuid, UUID lineUuid) {
        return cartItemRepo.findOwn(lineUuid, customerUuid)
                .orElseThrow(() -> new ResourceNotFoundException("This is not in your cart anymore."));
    }

    // A line with quantity 0. It is not saved yet.
    private CartItem newLine(Customer customer, AddToCartReqDto request) {
        CartItem line = new CartItem();
        line.setCustomer(customer);
        if (request.getComboOfferUuid() != null) {
            line.setComboOffer(comboOfferRepo.findByUuid(request.getComboOfferUuid())
                    .orElseThrow(() -> new ResourceNotFoundException("Combo offer not found.")));
        } else {
            line.setMenuItemVariant(menuItemVariantRepo.findByUuid(request.getMenuItemVariantUuid())
                    .orElseThrow(() -> new ResourceNotFoundException("Dish not found.")));
        }
        return line;
    }

    // The admin can turn off a combo, a dish or a whole category.
    private boolean isAvailable(CartItem cartItem) {
        if (cartItem.getComboOffer() != null) {
            return cartItem.getComboOffer().isActive();
        }
        MenuItem dish = cartItem.getMenuItemVariant().getItem();
        return dish.isActive() && dish.getCategory().isActive();
    }

    // A line is a dish or a combo offer. The price is always today's price.
    private CartItemResDto toItemResDto(CartItem cartItem) {
        CartItemResDto.CartItemResDtoBuilder line = CartItemResDto.builder()
                .uuid(cartItem.getUuid())
                .quantity(cartItem.getQuantity())
                .available(isAvailable(cartItem));

        BigDecimal price;
        if (cartItem.getComboOffer() != null) {
            ComboOffer combo = cartItem.getComboOffer();
            price = combo.getPrice();
            line.name(combo.getName());
        } else {
            MenuItemVariant variant = cartItem.getMenuItemVariant();
            price = variant.getPrice();
            line.name(variant.getItem().getName()).portionType(variant.getPortionType());
        }

        return line.unitPrice(price)
                .lineTotal(price.multiply(BigDecimal.valueOf(cartItem.getQuantity())))
                .build();
    }
}

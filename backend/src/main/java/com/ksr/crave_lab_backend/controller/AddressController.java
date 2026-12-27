package com.ksr.crave_lab_backend.controller;

import com.ksr.crave_lab_backend.dto.AddressReqDto;
import com.ksr.crave_lab_backend.dto.AddressResDto;
import com.ksr.crave_lab_backend.service.AddressService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Optional;
import java.util.UUID;

// A logged-in customer's own address (see PRD 4.2).
@RestController
@RequestMapping("/api/customer/address")
@RequiredArgsConstructor
public class AddressController {

    private final AddressService addressService;

    @GetMapping
    public Optional<AddressResDto> getAddress(Authentication authentication) {
        return addressService.getAddress(customerUuid(authentication));
    }

    @PutMapping
    public AddressResDto saveAddress(@Valid @RequestBody AddressReqDto request, Authentication authentication) {
        return addressService.saveAddress(customerUuid(authentication), request);
    }

    // The name is the customer's uuid, taken from their login token.
    private UUID customerUuid(Authentication authentication) {
        return UUID.fromString(authentication.getName());
    }
}

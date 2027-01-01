package com.ksr.crave_lab_backend.controller;

import com.ksr.crave_lab_backend.dto.AddressReqDto;
import com.ksr.crave_lab_backend.dto.AddressResDto;
import com.ksr.crave_lab_backend.service.AddressService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

// A logged-in customer's own addresses (see PRD 4.2).
@RestController
@RequestMapping("/api/customer/addresses")
@RequiredArgsConstructor
public class AddressController {

    private final AddressService addressService;

    @GetMapping
    public List<AddressResDto> getAddresses(Authentication authentication) {
        return addressService.getAddresses(customerUuid(authentication));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AddressResDto addAddress(@Valid @RequestBody AddressReqDto request, Authentication authentication) {
        return addressService.addAddress(customerUuid(authentication), request);
    }

    @PutMapping("/{uuid}")
    public AddressResDto updateAddress(@PathVariable UUID uuid, @Valid @RequestBody AddressReqDto request, Authentication authentication) {
        return addressService.updateAddress(customerUuid(authentication), uuid, request);
    }

    @DeleteMapping("/{uuid}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteAddress(@PathVariable UUID uuid, Authentication authentication) {
        addressService.deleteAddress(customerUuid(authentication), uuid);
    }

    // The name is the customer's uuid, taken from their login token.
    private UUID customerUuid(Authentication authentication) {
        return UUID.fromString(authentication.getName());
    }
}

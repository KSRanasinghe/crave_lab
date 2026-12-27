package com.ksr.crave_lab_backend.service;

import com.ksr.crave_lab_backend.dto.AddressReqDto;
import com.ksr.crave_lab_backend.dto.AddressResDto;
import com.ksr.crave_lab_backend.exception.ResourceNotFoundException;
import com.ksr.crave_lab_backend.model.Address;
import com.ksr.crave_lab_backend.model.Customer;
import com.ksr.crave_lab_backend.repo.AddressRepo;
import com.ksr.crave_lab_backend.repo.CustomerRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
import java.util.UUID;

// A customer's one saved address (see PRD 4.2).
@Service
@RequiredArgsConstructor
public class AddressService {

    private final AddressRepo addressRepo;
    private final CustomerRepo customerRepo;

    // Empty when the customer has not added an address yet.
    @Transactional(readOnly = true)
    public Optional<AddressResDto> getAddress(UUID customerUuid) {
        return addressRepo.findPrimary(customerUuid).map(this::toResDto);
    }

    // Adds the address the first time, updates the same one after that.
    @Transactional
    public AddressResDto saveAddress(UUID customerUuid, AddressReqDto request) {
        // Locked, so a double click can't add two addresses.
        Customer customer = customerRepo.findLocked(customerUuid)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found."));

        Address address = addressRepo.findPrimary(customerUuid).orElseGet(Address::new);
        address.setCustomer(customer);
        address.setPrimary(true);
        address.setAddressLine1(request.getAddressLine1().trim());
        address.setCity(request.getCity().trim());
        // No second line is saved as null, not as an empty text.
        String line2 = request.getAddressLine2();
        address.setAddressLine2(line2 == null || line2.isBlank() ? null : line2.trim());
        return toResDto(addressRepo.save(address));
    }

    private AddressResDto toResDto(Address address) {
        return AddressResDto.builder()
                .addressLine1(address.getAddressLine1())
                .addressLine2(address.getAddressLine2())
                .city(address.getCity())
                .primary(address.isPrimary())
                .build();
    }
}

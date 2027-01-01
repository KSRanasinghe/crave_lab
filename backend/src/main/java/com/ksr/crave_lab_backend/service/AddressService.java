package com.ksr.crave_lab_backend.service;

import com.ksr.crave_lab_backend.dto.AddressReqDto;
import com.ksr.crave_lab_backend.dto.AddressResDto;
import com.ksr.crave_lab_backend.exception.AddressLimitException;
import com.ksr.crave_lab_backend.exception.ResourceNotFoundException;
import com.ksr.crave_lab_backend.model.Address;
import com.ksr.crave_lab_backend.model.Customer;
import com.ksr.crave_lab_backend.repo.AddressRepo;
import com.ksr.crave_lab_backend.repo.CustomerRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

// A customer's saved addresses (see PRD 4.2).
@Service
@RequiredArgsConstructor
public class AddressService {

    private static final int MAX_ADDRESSES = 5;

    private final AddressRepo addressRepo;
    private final CustomerRepo customerRepo;

    // Empty when the customer has not added an address yet.
    @Transactional(readOnly = true)
    public List<AddressResDto> getAddresses(UUID customerUuid) {
        return addressRepo.findByCustomer(customerUuid).stream()
                .map(this::toResDto)
                .toList();
    }

    // The first address becomes primary by itself.
    @Transactional
    public AddressResDto addAddress(UUID customerUuid, AddressReqDto request) {
        Customer customer = lockCustomer(customerUuid);

        List<Address> saved = addressRepo.findByCustomer(customerUuid);
        if (saved.size() >= MAX_ADDRESSES) {
            throw new AddressLimitException(MAX_ADDRESSES);
        }

        Address address = new Address();
        address.setCustomer(customer);
        address.setPrimary(saved.isEmpty());
        fill(address, request);
        return toResDto(addressRepo.save(address));
    }

    @Transactional
    public AddressResDto updateAddress(UUID customerUuid, UUID addressUuid, AddressReqDto request) {
        lockCustomer(customerUuid);

        Address address = findAddress(customerUuid, addressUuid);
        fill(address, request);
        return toResDto(address);
    }

    // When the primary one is deleted, the oldest of the others takes its place.
    @Transactional
    public void deleteAddress(UUID customerUuid, UUID addressUuid) {
        lockCustomer(customerUuid);

        Address address = findAddress(customerUuid, addressUuid);
        addressRepo.delete(address);
        if (address.isPrimary()) {
            addressRepo.findByCustomer(customerUuid).stream()
                    .findFirst()
                    .ifPresent(next -> next.setPrimary(true));
        }
    }

    // Requests for the same customer go one by one, so the rules can't break.
    private Customer lockCustomer(UUID customerUuid) {
        return customerRepo.findLocked(customerUuid)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found."));
    }

    // Someone else's address is "not found" too.
    private Address findAddress(UUID customerUuid, UUID addressUuid) {
        return addressRepo.findOwn(addressUuid, customerUuid)
                .orElseThrow(() -> new ResourceNotFoundException("Address not found."));
    }

    // Copies what the customer typed into the address.
    private void fill(Address address, AddressReqDto request) {
        if (request.isPrimary()) {
            makePrimary(address);
        }
        address.setAddressLine1(request.getAddressLine1().trim());
        address.setCity(request.getCity().trim());
        // No second line is saved as null, not as an empty text.
        String line2 = request.getAddressLine2();
        address.setAddressLine2(line2 == null || line2.isBlank() ? null : line2.trim());
    }

    // The old primary address becomes a normal one, so there is only one.
    private void makePrimary(Address address) {
        addressRepo.findPrimary(address.getCustomer().getUuid())
                .ifPresent(old -> old.setPrimary(false));
        address.setPrimary(true);
    }

    private AddressResDto toResDto(Address address) {
        return AddressResDto.builder()
                .uuid(address.getUuid())
                .addressLine1(address.getAddressLine1())
                .addressLine2(address.getAddressLine2())
                .city(address.getCity())
                .primary(address.isPrimary())
                .build();
    }
}

package com.ksr.crave_lab_backend.service;

import com.ksr.crave_lab_backend.dto.ProfileResDto;
import com.ksr.crave_lab_backend.dto.UpdateProfileReqDto;
import com.ksr.crave_lab_backend.exception.InvalidOtpException;
import com.ksr.crave_lab_backend.exception.OtpWaitException;
import com.ksr.crave_lab_backend.exception.PhoneTakenException;
import com.ksr.crave_lab_backend.exception.ResourceNotFoundException;
import com.ksr.crave_lab_backend.model.Customer;
import com.ksr.crave_lab_backend.repo.CustomerPhoneRepo;
import com.ksr.crave_lab_backend.repo.CustomerRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

// A customer's own profile (see PRD 4.2).
@Service
@RequiredArgsConstructor
public class ProfileService {

    private final CustomerRepo customerRepo;
    private final CustomerPhoneRepo customerPhoneRepo;
    private final CustomerAuthService customerAuthService;

    @Transactional(readOnly = true)
    public ProfileResDto getProfile(UUID customerUuid) {
        return toResDto(findCustomer(customerUuid));
    }

    // Wrong codes must stay counted even when we throw an error.
    @Transactional(noRollbackFor = {InvalidOtpException.class, OtpWaitException.class})
    public ProfileResDto updateProfile(UUID customerUuid, UpdateProfileReqDto request) {
        Customer customer = findCustomer(customerUuid);

        // The phone goes first, so a wrong code saves nothing else.
        if (!request.getPhone().equals(customer.getCustomerPhone().getPhone())) {
            changePhone(customer, request.getPhone(), request.getCode());
        }

        customer.setTitle(request.getTitle().trim());
        customer.setFirstName(request.getFirstName().trim());
        customer.setLastName(request.getLastName().trim());
        // No email is saved as null, not as an empty text.
        String email = request.getEmail();
        customer.setEmail(email == null || email.isBlank() ? null : email);
        return toResDto(customer);
    }

    // The code proves the new number belongs to this customer.
    private void changePhone(Customer customer, String newPhone, String code) {
        if (code == null) {
            throw new InvalidOtpException("Enter the code we sent to your new number.");
        }
        customerAuthService.checkCode(newPhone, code);

        if (customerPhoneRepo.findByPhone(newPhone).isPresent()) {
            throw new PhoneTakenException();
        }
        customer.getCustomerPhone().setPhone(newPhone);
    }

    private Customer findCustomer(UUID customerUuid) {
        return customerRepo.findByUuid(customerUuid)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found."));
    }

    private ProfileResDto toResDto(Customer customer) {
        return ProfileResDto.builder()
                .title(customer.getTitle())
                .firstName(customer.getFirstName())
                .lastName(customer.getLastName())
                .phone(customer.getCustomerPhone().getPhone())
                .email(customer.getEmail())
                .build();
    }
}

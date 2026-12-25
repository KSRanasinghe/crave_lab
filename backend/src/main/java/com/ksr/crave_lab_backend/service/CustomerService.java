package com.ksr.crave_lab_backend.service;

import com.ksr.crave_lab_backend.dto.CustomerResDto;
import com.ksr.crave_lab_backend.model.Customer;
import com.ksr.crave_lab_backend.model.CustomerPhone;
import com.ksr.crave_lab_backend.repo.CustomerPhoneRepo;
import com.ksr.crave_lab_backend.repo.CustomerRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CustomerService {

    private final CustomerRepo customerRepo;
    private final CustomerPhoneRepo customerPhoneRepo;

    // Looks up a customer by phone for a walk-in order, reusing an existing
    // record (and ignoring the newly typed name/title in that case - the
    // existing record is left as is, same as before lastName was added).
    @Transactional
    public Customer findOrCreateWalkIn(String title, String firstName, String lastName, String phone) {
        return customerPhoneRepo.findByPhone(phone)
                .map(CustomerPhone::getCustomer)
                .orElseGet(() -> {
                    Customer customer = new Customer();
                    customer.setTitle(title);
                    customer.setFirstName(firstName);
                    customer.setLastName(lastName);
                    customer = customerRepo.save(customer);

                    CustomerPhone customerPhone = new CustomerPhone();
                    customerPhone.setCustomer(customer);
                    customerPhone.setPhone(phone);
                    customerPhoneRepo.save(customerPhone);

                    // Set the in-memory back-reference too - the inverse side
                    // of this OneToOne isn't picked up automatically on an
                    // entity we just constructed ourselves this transaction.
                    customer.setCustomerPhone(customerPhone);
                    return customer;
                });
    }

    // Cashier's phone-search dropdown on the walk-in order form (see PRD
    // 5.2/5.5) - @Transactional keeps the session open so the lazy
    // customerPhone association below can still be read.
    @Transactional(readOnly = true)
    public List<CustomerResDto> searchByPhone(String phone) {
        return customerRepo.findTop10ByCustomerPhone_PhoneContainingOrderByCreatedAtDesc(phone).stream()
                .map(customer -> CustomerResDto.builder()
                        .uuid(customer.getUuid())
                        .title(customer.getTitle())
                        .firstName(customer.getFirstName())
                        .lastName(customer.getLastName())
                        .phone(customer.getCustomerPhone().getPhone())
                        .build())
                .toList();
    }
}

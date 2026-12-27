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

    // Reuses the customer with this phone. A saved name is kept, an empty one is filled in.
    @Transactional
    public Customer findOrCreateWalkIn(String title, String firstName, String lastName, String phone) {
        Customer customer = findOrCreate(phone);
        if (customer.getFirstName() == null) {
            customer.setTitle(title);
            customer.setFirstName(firstName);
            customer.setLastName(lastName);
        }
        return customer;
    }

    // After a correct code: a walk-in record becomes their account, a new phone gets a new one.
    @Transactional
    public Customer findOrCreateAccount(String phone) {
        Customer customer = findOrCreate(phone);
        customer.getCustomerPhone().setHasLoginAccess(true);
        return customer;
    }

    // Cashier's phone-search dropdown on the walk-in order form (see PRD
    // 5.2/5.5) - @Transactional keeps the session open so the lazy
    // customerPhone association below can still be read.
    @Transactional(readOnly = true)
    public List<CustomerResDto> searchByPhone(String phone) {
        return customerRepo.findTop10ByCustomerPhone_PhoneContainingOrderByCreatedAtDesc(phone).stream()
                // No name saved yet means nothing to fill in for Cashier.
                .filter(customer -> customer.getFirstName() != null)
                .map(this::toResDto)
                .toList();
    }

    public CustomerResDto toResDto(Customer customer) {
        return CustomerResDto.builder()
                .uuid(customer.getUuid())
                .title(customer.getTitle())
                .firstName(customer.getFirstName())
                .lastName(customer.getLastName())
                .phone(customer.getCustomerPhone().getPhone())
                .build();
    }

    private Customer findOrCreate(String phone) {
        return customerPhoneRepo.findByPhone(phone)
                .map(CustomerPhone::getCustomer)
                .orElseGet(() -> {
                    Customer customer = customerRepo.save(new Customer());

                    CustomerPhone customerPhone = new CustomerPhone();
                    customerPhone.setCustomer(customer);
                    customerPhone.setPhone(phone);
                    customerPhoneRepo.save(customerPhone);

                    // Hibernate doesn't fill this side in by itself for a new customer.
                    customer.setCustomerPhone(customerPhone);
                    return customer;
                });
    }
}

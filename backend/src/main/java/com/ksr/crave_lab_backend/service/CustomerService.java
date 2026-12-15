package com.ksr.crave_lab_backend.service;

import com.ksr.crave_lab_backend.model.Customer;
import com.ksr.crave_lab_backend.repo.CustomerRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CustomerService {

    private final CustomerRepo customerRepo;

    // Looks up a customer by phone for a walk-in order, reusing an existing
    // record (walk-in or a real account) if one exists - see PRD 5.5. Never
    // overwrites an existing record's name; if it's wrong, Cashier catches
    // that when reading the name back to the customer.
    public Customer findOrCreateWalkIn(String name, String phone) {
        return customerRepo.findByPhoneAndEmailIsNull(phone)
                .or(() -> customerRepo.findByPhoneAndEmailIsNotNull(phone))
                .orElseGet(() -> {
                    Customer customer = new Customer();
                    customer.setName(name);
                    customer.setPhone(phone);
                    return customerRepo.save(customer);
                });
    }
}

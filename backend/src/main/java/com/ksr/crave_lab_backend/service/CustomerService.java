package com.ksr.crave_lab_backend.service;

import com.ksr.crave_lab_backend.model.Customer;
import com.ksr.crave_lab_backend.model.CustomerPhone;
import com.ksr.crave_lab_backend.repo.CustomerPhoneRepo;
import com.ksr.crave_lab_backend.repo.CustomerRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CustomerService {

    private final CustomerRepo customerRepo;
    private final CustomerPhoneRepo customerPhoneRepo;

    // Looks up a customer by phone for a walk-in order, reusing an existing record
    @Transactional
    public Customer findOrCreateWalkIn(String title, String name, String phone) {
        return customerPhoneRepo.findByPhone(phone)
                .map(CustomerPhone::getCustomer)
                .orElseGet(() -> {
                    Customer customer = new Customer();
                    customer.setTitle(title);
                    customer.setFirstName(name);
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
}

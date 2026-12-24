package com.ksr.crave_lab_backend.controller;

import com.ksr.crave_lab_backend.dto.CustomerResDto;
import com.ksr.crave_lab_backend.service.CustomerService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

// Cashier looking up an existing customer while placing a walk-in order (see PRD 5.2/5.5).
@RestController
@RequestMapping("/api/backoffice/customers")
@RequiredArgsConstructor
public class CustomerController {

    private final CustomerService customerService;

    @GetMapping("/search")
    @PreAuthorize("hasRole('CASHIER')")
    public List<CustomerResDto> searchByPhone(@RequestParam String phone) {
        return customerService.searchByPhone(phone);
    }
}

package com.ksr.crave_lab_backend.controller;

import com.ksr.crave_lab_backend.dto.BackofficeUserResDto;
import com.ksr.crave_lab_backend.dto.CreateBackofficeUserReqDto;
import com.ksr.crave_lab_backend.service.BackofficeUserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

// Only a Super Admin can add staff users or see the staff list (see PRD 5.1).
@RestController
@RequestMapping("/api/backoffice/users")
@RequiredArgsConstructor
@PreAuthorize("hasRole('SUPER_ADMIN')")
public class BackofficeUserController {

    private final BackofficeUserService backofficeUserService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BackofficeUserResDto createUser(@Valid @RequestBody CreateBackofficeUserReqDto request) {
        return backofficeUserService.createUser(request);
    }

    @GetMapping
    public List<BackofficeUserResDto> listUsers() {
        return backofficeUserService.listUsers();
    }
}

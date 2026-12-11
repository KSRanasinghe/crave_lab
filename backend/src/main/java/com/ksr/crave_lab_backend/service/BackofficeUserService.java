package com.ksr.crave_lab_backend.service;

import com.ksr.crave_lab_backend.dto.BackofficeUserResDto;
import com.ksr.crave_lab_backend.dto.CreateBackofficeUserReqDto;
import com.ksr.crave_lab_backend.exception.DuplicateUsernameException;
import com.ksr.crave_lab_backend.model.BackofficeUser;
import com.ksr.crave_lab_backend.repo.BackofficeUserRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

// Super Admin managing staff accounts (see PRD 5.1).
@Service
@RequiredArgsConstructor
public class BackofficeUserService {

    private final BackofficeUserRepo backofficeUserRepo;
    private final PasswordEncoder passwordEncoder;

    public BackofficeUserResDto createUser(CreateBackofficeUserReqDto request) {
        if (backofficeUserRepo.findByUsername(request.getUsername()).isPresent()) {
            throw new DuplicateUsernameException(request.getUsername());
        }

        BackofficeUser user = BackofficeUser.builder()
                .username(request.getUsername())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(request.getRole())
                .active(true)
                .build();
        backofficeUserRepo.save(user);

        return toResDto(user);
    }

    public List<BackofficeUserResDto> listUsers() {
        return backofficeUserRepo.findAll().stream()
                .map(this::toResDto)
                .toList();
    }

    private BackofficeUserResDto toResDto(BackofficeUser user) {
        return BackofficeUserResDto.builder()
                .uuid(user.getUuid())
                .username(user.getUsername())
                .role(user.getRole())
                .active(user.isActive())
                .build();
    }
}

package com.ksr.crave_lab_backend.service;

import com.ksr.crave_lab_backend.dto.ActivityLogResDto;
import com.ksr.crave_lab_backend.exception.ResourceNotFoundException;
import com.ksr.crave_lab_backend.model.ActivityLog;
import com.ksr.crave_lab_backend.model.BackofficeUser;
import com.ksr.crave_lab_backend.repo.ActivityLogRepo;
import com.ksr.crave_lab_backend.repo.BackofficeUserRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

// Records "who did what" for the back office (see PRD 5.1, 5.4) - kept
// simple on purpose, not a full audit system.
@Service
@RequiredArgsConstructor
public class ActivityLogService {

    private final ActivityLogRepo activityLogRepo;
    private final BackofficeUserRepo backofficeUserRepo;

    public void log(UUID actorUuid, String action) {
        BackofficeUser actor = backofficeUserRepo.findByUuid(actorUuid)
                .orElseThrow(() -> new ResourceNotFoundException("Staff user not found"));

        ActivityLog entry = new ActivityLog();
        entry.setBackofficeUser(actor);
        entry.setAction(action);
        activityLogRepo.save(entry);
    }

    public List<ActivityLogResDto> listLogs() {
        return activityLogRepo.findAllByOrderByCreatedAtDesc().stream()
                .map(entry -> ActivityLogResDto.builder()
                        .username(entry.getBackofficeUser().getUsername())
                        .action(entry.getAction())
                        .createdAt(entry.getCreatedAt())
                        .build())
                .toList();
    }
}

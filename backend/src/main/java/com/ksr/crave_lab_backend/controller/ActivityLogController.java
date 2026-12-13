package com.ksr.crave_lab_backend.controller;

import com.ksr.crave_lab_backend.dto.ActivityLogResDto;
import com.ksr.crave_lab_backend.service.ActivityLogService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

// Only a Super Admin can view the activity log (see PRD 5.1).
@RestController
@RequestMapping("/api/backoffice/activity-log")
@RequiredArgsConstructor
@PreAuthorize("hasRole('SUPER_ADMIN')")
public class ActivityLogController {

    private final ActivityLogService activityLogService;

    @GetMapping
    public List<ActivityLogResDto> listLogs() {
        return activityLogService.listLogs();
    }
}

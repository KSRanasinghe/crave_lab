package com.ksr.crave_lab_backend.repo;

import com.ksr.crave_lab_backend.model.ActivityLog;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ActivityLogRepo extends JpaRepository<ActivityLog, Long> {
}

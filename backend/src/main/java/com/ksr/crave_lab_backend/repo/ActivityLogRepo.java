package com.ksr.crave_lab_backend.repo;

import com.ksr.crave_lab_backend.model.ActivityLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ActivityLogRepo extends JpaRepository<ActivityLog, Long> {

    // Most recent activity first, for the back office's activity log view.
    List<ActivityLog> findAllByOrderByCreatedAtDesc();
}

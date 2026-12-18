package com.ksr.crave_lab_backend.repo;

import com.ksr.crave_lab_backend.model.ActivityLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ActivityLogRepo extends JpaRepository<ActivityLog, Long> {

    // Most recent activity first, for the back office's activity log view.
    Page<ActivityLog> findAllByOrderByCreatedAtDesc(Pageable pageable);
}

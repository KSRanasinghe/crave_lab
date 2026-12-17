package com.ksr.crave_lab_backend.repo;

import com.ksr.crave_lab_backend.model.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PaymentRepo extends JpaRepository<Payment, Long> {

    Optional<Payment> findByOrderId(Long orderId);

    // Used when a request comes in with a payment's public uuid.
    Optional<Payment> findByUuid(UUID uuid);

    // Revenue reports (see PRD 5.1) - aggregated in the DB, not loaded row
    // by row into Java, so this stays fast no matter how many payments pile
    // up over time. Grouped by paid_at (when the money actually came in),
    // not createdAt, so a walk-in order paid days after it's taken still
    // counts on the day it was actually paid. paid_at is converted to
    // Sri Lanka local time before truncating, so the day/month boundaries
    // match the business's actual calendar day, not the DB's own timezone.
    @Query(value = "SELECT TO_CHAR(DATE_TRUNC('day', paid_at AT TIME ZONE 'Asia/Colombo'), 'YYYY-MM-DD') AS label, SUM(amount) AS revenue " +
            "FROM payments WHERE status = :status AND paid_at >= :since " +
            "GROUP BY 1 ORDER BY 1", nativeQuery = true)
    List<RevenuePoint> findDailyRevenue(@Param("since") Instant since, @Param("status") String status);

    @Query(value = "SELECT TO_CHAR(DATE_TRUNC('month', paid_at AT TIME ZONE 'Asia/Colombo'), 'YYYY-MM') AS label, SUM(amount) AS revenue " +
            "FROM payments WHERE status = :status AND paid_at >= :since " +
            "GROUP BY 1 ORDER BY 1", nativeQuery = true)
    List<RevenuePoint> findMonthlyRevenue(@Param("since") Instant since, @Param("status") String status);

    @Query(value = "SELECT TO_CHAR(DATE_TRUNC('year', paid_at AT TIME ZONE 'Asia/Colombo'), 'YYYY') AS label, SUM(amount) AS revenue " +
            "FROM payments WHERE status = :status " +
            "GROUP BY 1 ORDER BY 1", nativeQuery = true)
    List<RevenuePoint> findAnnualRevenue(@Param("status") String status);

    interface RevenuePoint {
        String getLabel();

        BigDecimal getRevenue();
    }
}

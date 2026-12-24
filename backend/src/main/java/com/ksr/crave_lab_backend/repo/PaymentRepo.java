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

    // Paid money grouped by Sri Lanka day, month or year, depending on the label format.
    @Query(value = """
            SELECT TO_CHAR(paid_at AT TIME ZONE 'Asia/Colombo', :labelFormat) AS label,
                   COUNT(*) AS orders,
                   COALESCE(SUM(amount) FILTER (WHERE payment_method = 'CASH'), 0) AS cash,
                   COALESCE(SUM(amount) FILTER (WHERE payment_method = 'CARD'), 0) AS card,
                   COALESCE(SUM(amount) FILTER (WHERE payment_method = 'ONLINE'), 0) AS online,
                   SUM(amount) AS revenue
            FROM payments
            WHERE status = 'SUCCEEDED' AND paid_at >= :from AND paid_at < :to
            GROUP BY 1 ORDER BY 1
            """, nativeQuery = true)
    List<RevenueRow> findRevenue(@Param("labelFormat") String labelFormat, @Param("from") Instant from, @Param("to") Instant to);

    // Combos are counted at their own price, so their zero-price item rows are skipped.
    @Query(value = """
            SELECT s.name AS name, s.portion AS portion, SUM(s.quantity) AS quantity, SUM(s.quantity * s.unit_price) AS revenue
            FROM (
                SELECT oi.order_id, 'ITEM' AS kind, v.id AS sold_id, m.name, v.portion_type AS portion, oi.quantity, oi.unit_price
                FROM order_items oi
                JOIN menu_item_variants v ON v.id = oi.menu_item_variant_id
                JOIN menu_items m ON m.id = v.item_id
                WHERE oi.combo_offer_id IS NULL
                UNION ALL
                SELECT oc.order_id, 'COMBO', c.id, c.name, NULL, oc.quantity, oc.unit_price
                FROM order_combo_offers oc
                JOIN combo_offers c ON c.id = oc.combo_offer_id
            ) s
            JOIN payments p ON p.order_id = s.order_id
            WHERE p.status = 'SUCCEEDED' AND p.paid_at >= :from AND p.paid_at < :to
            GROUP BY s.kind, s.sold_id, s.name, s.portion
            ORDER BY revenue DESC, quantity DESC, name
            LIMIT 5
            """, nativeQuery = true)
    List<BestSellerRow> findBestSellers(@Param("from") Instant from, @Param("to") Instant to);

    interface RevenueRow {
        String getLabel();

        long getOrders();

        BigDecimal getCash();

        BigDecimal getCard();

        BigDecimal getOnline();

        BigDecimal getRevenue();
    }

    interface BestSellerRow {
        String getName();

        String getPortion();

        long getQuantity();

        BigDecimal getRevenue();
    }
}

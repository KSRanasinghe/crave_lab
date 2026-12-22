package com.ksr.crave_lab_backend.repo;

import com.ksr.crave_lab_backend.model.OrderComboOffer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderComboOfferRepo extends JpaRepository<OrderComboOffer, Long> {

    List<OrderComboOffer> findByOrderId(Long orderId);
}

package com.ksr.crave_lab_backend.repo;

import com.ksr.crave_lab_backend.model.ComboOffer;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ComboOfferRepo extends JpaRepository<ComboOffer, Long> {

    // Used when a request comes in with a combo offer's public uuid.
    Optional<ComboOffer> findByUuid(UUID uuid);

    // Only the combo offers customers can see.
    List<ComboOffer> findByActiveTrue(Sort sort);
}

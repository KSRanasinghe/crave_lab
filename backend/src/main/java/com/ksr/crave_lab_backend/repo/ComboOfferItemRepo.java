package com.ksr.crave_lab_backend.repo;

import com.ksr.crave_lab_backend.model.ComboOfferItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ComboOfferItemRepo extends JpaRepository<ComboOfferItem, Long> {

    List<ComboOfferItem> findByComboOfferId(Long comboOfferId);

    // Used to find every combo offer that would be affected by
    // deactivating a given menu item (see PRD 5.1 - cascade deactivation).
    List<ComboOfferItem> findByMenuItemVariant_Item_Id(Long itemId);
}

package com.ksr.crave_lab_backend.repo;

import com.ksr.crave_lab_backend.model.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CartItemRepo extends JpaRepository<CartItem, Long> {

    // The customer's cart, oldest line first. Loads the dishes and combos in the same query.
    @Query("""
            select c from CartItem c
            left join fetch c.menuItemVariant v
            left join fetch v.item i
            left join fetch i.category
            left join fetch c.comboOffer
            where c.customer.uuid = :customerUuid
            order by c.id
            """)
    List<CartItem> findByCustomer(UUID customerUuid);

    // The line that already has this dish size or this combo, if there is one.
    @Query("""
            select c from CartItem c
            left join c.menuItemVariant v
            left join c.comboOffer o
            where c.customer.uuid = :customerUuid
            and (v.uuid = :variantUuid or o.uuid = :comboUuid)
            """)
    Optional<CartItem> findSame(UUID customerUuid, UUID variantUuid, UUID comboUuid);

    // One line, only if it is in this customer's cart.
    @Query("select c from CartItem c where c.uuid = :uuid and c.customer.uuid = :customerUuid")
    Optional<CartItem> findOwn(UUID uuid, UUID customerUuid);
}

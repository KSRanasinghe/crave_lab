package com.ksr.crave_lab_backend.dto;

import lombok.Builder;
import lombok.Getter;

// Response for deactivating a menu item - also reports how many combo
// offers got deactivated along with it, since they can't be sold without
// one of their items (see PRD 5.1).
@Getter
@Builder
public class DeactivateMenuItemResDto {
    private final MenuItemResDto item;
    private final int deactivatedComboOfferCount;
}

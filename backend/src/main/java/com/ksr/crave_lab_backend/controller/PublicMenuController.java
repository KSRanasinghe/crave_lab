package com.ksr.crave_lab_backend.controller;

import com.ksr.crave_lab_backend.dto.ComboOfferResDto;
import com.ksr.crave_lab_backend.dto.MenuItemResDto;
import com.ksr.crave_lab_backend.service.ComboOfferService;
import com.ksr.crave_lab_backend.service.MenuItemService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

// The menu customers see, no login needed (see PRD 4.1).
@RestController
@RequestMapping("/api/public")
@RequiredArgsConstructor
public class PublicMenuController {

    private final MenuItemService menuItemService;
    private final ComboOfferService comboOfferService;

    @GetMapping("/menu-items")
    public List<MenuItemResDto> listMenuItems() {
        return menuItemService.listActiveMenuItems();
    }

    @GetMapping("/combo-offers")
    public List<ComboOfferResDto> listComboOffers() {
        return comboOfferService.listActiveComboOffers();
    }
}

package com.ksr.crave_lab_backend.service;

import com.ksr.crave_lab_backend.exception.InvalidOrderOperationException;
import com.ksr.crave_lab_backend.repo.ComboOfferItemRepo;
import com.ksr.crave_lab_backend.repo.ComboOfferRepo;
import com.ksr.crave_lab_backend.repo.MenuItemVariantRepo;
import com.ksr.crave_lab_backend.repo.OrderComboOfferRepo;
import com.ksr.crave_lab_backend.repo.OrderItemRepo;
import com.ksr.crave_lab_backend.repo.OrderRepo;
import com.ksr.crave_lab_backend.repo.PaymentRepo;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Page;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoMoreInteractions;
import static org.mockito.Mockito.when;

class OrderServiceSearchTest {

    private final OrderRepo orderRepo = mock(OrderRepo.class);
    private final OrderService orderService = new OrderService(
            orderRepo, mock(OrderItemRepo.class), mock(OrderComboOfferRepo.class), mock(PaymentRepo.class),
            mock(MenuItemVariantRepo.class), mock(ComboOfferRepo.class), mock(ComboOfferItemRepo.class),
            mock(CustomerService.class), mock(ActivityLogService.class), mock(ApplicationEventPublisher.class));

    @Test
    void orderNumberMustMatchExactly() {
        orderService.searchOrders(8L, null, 0, 10);

        verify(orderRepo).findById(8L);
        verifyNoMoreInteractions(orderRepo);
    }

    @ParameterizedTest
    @CsvSource({"771112222,771112222", "0771112222,771112222", "+94771112222,94771112222", "077 111 2222,771112222", "2222,2222"})
    void phoneMatchesAnyPart(String typed, String searched) {
        when(orderRepo.searchByPhone(any(), any())).thenReturn(Page.empty());

        orderService.searchOrders(null, typed, 0, 10);

        verify(orderRepo).searchByPhone(eq(searched), any());
        verifyNoMoreInteractions(orderRepo);
    }

    @Test
    void needsExactlyOneSearchValue() {
        assertThatThrownBy(() -> orderService.searchOrders(null, null, 0, 10)).isInstanceOf(InvalidOrderOperationException.class);
        assertThatThrownBy(() -> orderService.searchOrders(8L, "771112222", 0, 10)).isInstanceOf(InvalidOrderOperationException.class);
    }

    // Without this check, an empty phone would match every order.
    @ParameterizedTest
    @ValueSource(strings = {"", " ", "%", "abc", "0"})
    void phoneWithoutDigitsIsRejected(String phone) {
        assertThatThrownBy(() -> orderService.searchOrders(null, phone, 0, 10)).isInstanceOf(InvalidOrderOperationException.class);
    }
}

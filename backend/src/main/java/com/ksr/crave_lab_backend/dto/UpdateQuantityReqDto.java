package com.ksr.crave_lab_backend.dto;

import com.ksr.crave_lab_backend.model.CartItem;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.Getter;
import lombok.Setter;

// The new quantity of one cart line.
@Getter
@Setter
public class UpdateQuantityReqDto {

    @Min(value = 1, message = "Quantity must be at least 1.")
    @Max(value = CartItem.MAX_QUANTITY, message = "You can add up to " + CartItem.MAX_QUANTITY + " of the same item.")
    private int quantity;
}

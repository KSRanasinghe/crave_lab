// Mirrors backend/.../dto/RestaurantSettingsResDto.java
// deliveryFee/minDeliveryOrderValue are BigDecimal on the backend, serialized
// as plain JSON numbers; openTime/closeTime are LocalTime, serialized as
// "HH:mm:ss" strings (or null if never set).
export type RestaurantSettings = {
    deliveryFee: number
    minDeliveryOrderValue: number
    openTime: string | null
    closeTime: string | null
    updatedAt: string
}

// Mirrors backend/.../dto/UpdateRestaurantSettingsReqDto.java
export type UpdateRestaurantSettingsRequest = {
    deliveryFee: number
    minDeliveryOrderValue: number
    openTime: string | null
    closeTime: string | null
}

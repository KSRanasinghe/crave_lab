// Mirrors backend/.../dto/ComboOfferItemResDto.java
export type ComboOfferItem = {
    menuItemVariantUuid: string
    menuItemName: string
    portionType: "NORMAL" | "LARGE"
    quantity: number
}

// Mirrors backend/.../dto/ComboOfferResDto.java
export type ComboOffer = {
    uuid: string
    name: string
    imageUrl: string | null
    price: number
    items: ComboOfferItem[]
}

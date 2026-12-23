import type { PortionType } from "@/types/menu"

// Mirrors backend/.../dto/ComboOfferItemResDto.java
export type ComboOfferItem = {
    menuItemVariantUuid: string
    menuItemName: string
    portionType: PortionType
    quantity: number
}

// Mirrors backend/.../dto/ComboOfferResDto.java
export type ComboOffer = {
    uuid: string
    name: string
    imageUrl: string | null
    price: number
    active: boolean
    items: ComboOfferItem[]
}

// Mirrors backend/.../dto/ComboOfferItemReqDto.java
export type ComboOfferItemRequest = {
    menuItemVariantUuid: string
    quantity: number
}

// Mirrors backend/.../dto/ComboOfferReqDto.java
export type ComboOfferRequest = {
    name: string
    imageUrl: string | null
    price: number
    items: ComboOfferItemRequest[]
}

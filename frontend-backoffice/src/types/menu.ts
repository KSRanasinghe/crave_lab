// Mirrors backend/.../dto/CategoryResDto.java
export type Category = {
    uuid: string
    name: string
    displayOrder: number
    active: boolean
}

// Mirrors backend/.../dto/CategoryReqDto.java
export type CategoryRequest = {
    name: string
    displayOrder: number
}

// Mirrors backend/.../model/enums/PortionType.java
export type PortionType = "NORMAL" | "LARGE"

// Mirrors backend/.../dto/MenuItemVariantResDto.java
export type MenuItemVariant = {
    uuid: string
    portionType: PortionType
    price: number
    isDefault: boolean
}

// Mirrors backend/.../dto/MenuItemResDto.java
export type MenuItem = {
    uuid: string
    categoryUuid: string
    categoryName: string
    categoryActive: boolean
    name: string
    description: string | null
    imageUrl: string | null
    active: boolean
    variants: MenuItemVariant[]
}

// Mirrors backend/.../dto/MenuItemReqDto.java - price is used when
// hasMultiplePortions is false, normalPrice/largePrice when it's true.
export type MenuItemRequest = {
    categoryUuid: string
    name: string
    description: string | null
    imageUrl: string | null
    hasMultiplePortions: boolean
    price?: number
    normalPrice?: number
    largePrice?: number
}

// Mirrors backend/.../dto/DeactivateMenuItemResDto.java
export type DeactivateMenuItemResult = {
    item: MenuItem
    deactivatedComboOfferCount: number
}

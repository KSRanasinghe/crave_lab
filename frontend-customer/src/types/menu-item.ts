// Mirrors backend/.../dto/MenuItemVariantResDto.java
export type MenuItemVariant = {
    uuid: string
    portionType: "NORMAL" | "LARGE"
    price: number
    default: boolean
}

// Mirrors the parts we use from backend/.../dto/MenuItemResDto.java
export type MenuItem = {
    uuid: string
    categoryUuid: string
    categoryName: string
    name: string
    description: string | null
    imageUrl: string | null
    variants: MenuItemVariant[]
}

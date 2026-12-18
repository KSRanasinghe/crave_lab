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

// Mirrors backend/.../dto/MenuItemResDto.java
export type MenuItem = {
    uuid: string
    categoryUuid: string
    categoryName: string
    name: string
    description: string | null
    price: number
    imageUrl: string | null
    inStock: boolean
    active: boolean
}

// Mirrors backend/.../dto/MenuItemReqDto.java
export type MenuItemRequest = {
    categoryUuid: string
    name: string
    description: string | null
    price: number
    imageUrl: string | null
}

// Mirrors backend/.../dto/PromotionResDto.java
export type Promotion = {
    uuid: string
    title: string
    description: string | null
    imageUrl: string | null
    startDate: string
    endDate: string
    active: boolean
}

// Mirrors backend/.../dto/PromotionReqDto.java
export type PromotionRequest = {
    title: string
    description: string | null
    imageUrl: string | null
    startDate: string
    endDate: string
}

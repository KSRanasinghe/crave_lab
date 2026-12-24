import type { PortionType } from "@/types/menu"

// Mirrors backend/.../model/enums/ReportPeriod.java
export type ReportPeriod = "DAILY" | "MONTHLY" | "ANNUAL"

// Mirrors backend/.../dto/RevenuePointResDto.java
export type RevenuePoint = {
    label: string
    orders: number
    cash: number
    card: number
    online: number
    revenue: number
}

// Mirrors backend/.../dto/BestSellerResDto.java
export type BestSeller = {
    name: string
    portionType: PortionType | null
    quantity: number
    revenue: number
}

// Mirrors backend/.../dto/RevenueReportResDto.java
export type RevenueReport = {
    revenue: number
    orders: number
    previousRevenue: number | null
    previousOrders: number | null
    points: RevenuePoint[]
    bestSellers: BestSeller[]
}

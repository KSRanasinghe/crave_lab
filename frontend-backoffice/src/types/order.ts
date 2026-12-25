import type { PortionType } from "@/types/menu"

// Mirrors backend/.../model/enums/OrderStatus.java
export type OrderStatus =
    | "PENDING"
    | "PREPARING"
    | "COMPLETED"
    | "OUT_FOR_DELIVERY"
    | "READY_FOR_PICKUP"
    | "DELIVERED"
    | "PICKED_UP"

// Mirrors backend/.../model/enums/OrderType.java
export type OrderType = "DELIVERY" | "PICKUP"

// Mirrors backend/.../model/enums/PaymentStatus.java
export type PaymentStatus = "PENDING" | "SUCCEEDED" | "FAILED" | "REFUNDED"

// Mirrors backend/.../model/enums/PaymentMethod.java
export type PaymentMethod = "CASH" | "CARD" | "ONLINE"

// Mirrors backend/.../dto/OrderItemResDto.java
export type OrderItem = {
    menuItemName: string
    portionType: PortionType
    quantity: number
    unitPrice: number
}

// Mirrors backend/.../dto/OrderComboOfferResDto.java
export type OrderComboOffer = {
    comboOfferName: string
    quantity: number
    unitPrice: number
}

// Mirrors backend/.../dto/OrderResDto.java
export type Order = {
    uuid: string
    orderNumber: number
    customerName: string
    customerPhone: string
    orderType: OrderType
    status: OrderStatus
    deliveryFee: number
    totalAmount: number
    paymentStatus: PaymentStatus
    paymentMethod: PaymentMethod | null
    items: OrderItem[]
    comboOffers: OrderComboOffer[]
    createdAt: string
}

// Mirrors backend/.../dto/OrderPageResDto.java
export type OrderPage = {
    entries: Order[]
    page: number
    totalPages: number
    totalElements: number
}

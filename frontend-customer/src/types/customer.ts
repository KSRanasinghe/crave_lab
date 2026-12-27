// Mirrors backend/.../dto/CustomerResDto.java
export type Customer = {
    uuid: string
    // The names are empty until the customer fills in their profile.
    title: string | null
    firstName: string | null
    lastName: string | null
    phone: string
}

// Mirrors backend/.../dto/CustomerLoginResDto.java
export type CustomerLogin = {
    accessToken: string
    refreshToken: string
    customer: Customer
}

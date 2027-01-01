// Mirrors backend/.../dto/CustomerResDto.java
export type Customer = {
    uuid: string
    // The names are empty until the customer fills in their profile.
    title: string | null
    firstName: string | null
    lastName: string | null
    phone: string
}

// Mirrors backend/.../dto/ProfileResDto.java
export type Profile = {
    title: string | null
    firstName: string | null
    lastName: string | null
    phone: string
    email: string | null
}

// Mirrors backend/.../dto/AddressResDto.java
export type Address = {
    uuid: string
    addressLine1: string
    addressLine2: string | null
    city: string
    primary: boolean
}

// Mirrors backend/.../dto/CustomerLoginResDto.java
export type CustomerLogin = {
    accessToken: string
    refreshToken: string
    customer: Customer
}

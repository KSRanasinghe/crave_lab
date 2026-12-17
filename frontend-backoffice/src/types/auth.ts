// Mirrors backend/.../model/enums/BackofficeRole.java
export type BackofficeRole = "SUPER_ADMIN" | "CASHIER" | "KITCHEN"

// Mirrors backend/.../dto/BackofficeLoginResDto.java
export type LoginResponse = {
    accessToken: string
    refreshToken: string
    username: string
    role: BackofficeRole
}

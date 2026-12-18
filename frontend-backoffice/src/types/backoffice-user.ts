import type { BackofficeRole } from "@/types/auth"

// Mirrors backend/.../dto/BackofficeUserResDto.java
export type BackofficeUser = {
    uuid: string
    username: string
    role: BackofficeRole
    active: boolean
}

// Mirrors backend/.../dto/GeneratePasswordResDto.java
export type GeneratePasswordResponse = {
    username: string
    newPassword: string
}

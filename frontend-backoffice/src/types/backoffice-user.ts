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

// Mirrors backend/.../dto/UpdateOwnCredentialsReqDto.java
export type UpdateOwnCredentialsRequest = {
    currentPassword: string
    newPassword: string
    newUsername: string
}

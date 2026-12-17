import type { BackofficeRole } from "@/types/auth"

const STORAGE_KEY = "crave-lab-backoffice-auth"

export type StoredAuth = {
    accessToken: string
    refreshToken: string
    username: string
    role: BackofficeRole
}

// Plain localStorage, matching how the backend already hands tokens back in
// the response body (no httpOnly cookies set up on that side).
export function getStoredAuth(): StoredAuth | null {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    try {
        return JSON.parse(raw) as StoredAuth
    } catch {
        return null
    }
}

export function setStoredAuth(auth: StoredAuth) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(auth))
}

export function clearStoredAuth() {
    localStorage.removeItem(STORAGE_KEY)
}

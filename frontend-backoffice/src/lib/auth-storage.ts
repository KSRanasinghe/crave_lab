import type { BackofficeRole } from "@/types/auth"

const STORAGE_KEY = "crave-lab-backoffice-auth"
const AUTH_CLEARED_EVENT = "crave-lab-auth-cleared"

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
    // api.ts clears storage from a plain interceptor, which has no way to
    // reach into AuthContext's React state directly - this event is how it
    // tells AuthProvider to forget the user too, so the UI doesn't keep
    // showing someone as logged in after their session is gone.
    window.dispatchEvent(new Event(AUTH_CLEARED_EVENT))
}

export function onAuthCleared(callback: () => void) {
    window.addEventListener(AUTH_CLEARED_EVENT, callback)
    return () => window.removeEventListener(AUTH_CLEARED_EVENT, callback)
}

// Runs when another tab logs in, logs out or gets new tokens.
export function onAuthChangedInOtherTab(callback: () => void) {
    // key is null when the whole storage was cleared.
    const listener = (e: StorageEvent) => {
        if (e.key === STORAGE_KEY || e.key === null) callback()
    }
    window.addEventListener("storage", listener)
    return () => window.removeEventListener("storage", listener)
}

// Reads a JWT's exp claim (seconds since epoch) without checking its
// signature - good enough for a client-side "is this obviously stale"
// check; the backend still does the real verification on every request.
function decodeJwtExpiryMs(token: string): number | null {
    try {
        const payload = token.split(".")[1]
        const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"))
        const exp = JSON.parse(json).exp
        return typeof exp === "number" ? exp * 1000 : null
    } catch {
        return null
    }
}

export function isAccessTokenExpired(auth: StoredAuth): boolean {
    const expiryMs = decodeJwtExpiryMs(auth.accessToken)
    return expiryMs === null || Date.now() >= expiryMs
}

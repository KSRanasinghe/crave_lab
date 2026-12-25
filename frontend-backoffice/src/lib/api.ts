import axios, { AxiosError, isAxiosError, type InternalAxiosRequestConfig } from "axios"
import { clearStoredAuth, getStoredAuth, isAccessTokenExpired, setStoredAuth, type StoredAuth } from "@/lib/auth-storage"
import type { LoginResponse } from "@/types/auth"

export const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
})

api.interceptors.request.use((config) => {
    const auth = getStoredAuth()
    if (auth) {
        config.headers.Authorization = `Bearer ${auth.accessToken}`
    }
    return config
})

// The backend rotates refresh tokens (the old one stops working the moment
// it's used), so if several requests 401 at once we must only call /refresh
// ONCE and let every request wait on that same result - otherwise all but
// the first refresh call would fail and log the user out for no reason.
let refreshPromise: Promise<StoredAuth> | null = null

export function refreshAuth(oldAccessToken: string): Promise<StoredAuth> {
    if (!refreshPromise) {
        refreshPromise = oneTabAtATime(() => getNewTokens(oldAccessToken)).finally(() => {
            refreshPromise = null
        })
    }
    return refreshPromise
}

// Other open tabs share the same refresh token, so they must take turns too.
function oneTabAtATime(work: () => Promise<StoredAuth>): Promise<StoredAuth> {
    // Browsers only offer locks on https and localhost.
    return "locks" in navigator ? navigator.locks.request("crave-lab-refresh", work) : work()
}

async function getNewTokens(oldAccessToken: string): Promise<StoredAuth> {
    const stored = getStoredAuth()
    if (!stored) throw new Error("Not logged in")
    // Another tab got new tokens while this one was waiting.
    if (stored.accessToken !== oldAccessToken && !isAccessTokenExpired(stored)) return stored

    // False if someone logged out or in during the refresh.
    const isSameLogin = () => getStoredAuth()?.refreshToken === stored.refreshToken
    try {
        const { data } = await axios.post<LoginResponse>(
            `${import.meta.env.VITE_API_BASE_URL}/api/backoffice/auth/refresh`,
            { refreshToken: stored.refreshToken },
            { timeout: 15_000 },
        )
        if (!isSameLogin()) throw new Error("The login changed")
        setStoredAuth(data)
        return data
    } catch (err) {
        // Only a refused token ends the login, not a lost connection.
        if (isAxiosError(err) && err.response?.status === 401 && isSameLogin()) clearStoredAuth()
        throw err
    }
}

// A token that still works right now, for the WebSocket login.
export async function getFreshAccessToken(): Promise<string> {
    const auth = getStoredAuth()
    if (!auth) throw new Error("Not logged in")
    if (!isAccessTokenExpired(auth)) return auth.accessToken

    return (await refreshAuth(auth.accessToken)).accessToken
}

api.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
        const originalRequest = error.config as (InternalAxiosRequestConfig & { _retried?: boolean }) | undefined
        const auth = getStoredAuth()

        if (error.response?.status !== 401 || !originalRequest || originalRequest._retried || !auth) {
            if (error.response?.status === 401) clearStoredAuth()
            return Promise.reject(error)
        }

        originalRequest._retried = true

        // The token this request used, which may already be older than the stored one.
        const usedToken = String(originalRequest.headers.Authorization).replace("Bearer ", "")
        const refreshed = await refreshAuth(usedToken)
        originalRequest.headers.Authorization = `Bearer ${refreshed.accessToken}`
        return api(originalRequest)
    }
)

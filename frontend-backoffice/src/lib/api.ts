import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios"
import { clearStoredAuth, getStoredAuth, isAccessTokenExpired, setStoredAuth } from "@/lib/auth-storage"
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
let refreshPromise: Promise<LoginResponse> | null = null

export function refreshAccessToken(refreshToken: string): Promise<LoginResponse> {
    if (!refreshPromise) {
        refreshPromise = axios
            .post<LoginResponse>(`${import.meta.env.VITE_API_BASE_URL}/api/backoffice/auth/refresh`, { refreshToken })
            .then((res) => res.data)
            .finally(() => {
                refreshPromise = null
            })
    }
    return refreshPromise
}

// A token that still works right now, for the WebSocket login.
export async function getFreshAccessToken(): Promise<string> {
    const auth = getStoredAuth()
    if (!auth) throw new Error("Not logged in")
    if (!isAccessTokenExpired(auth)) return auth.accessToken

    const refreshed = await refreshAccessToken(auth.refreshToken)
    setStoredAuth(refreshed)
    return refreshed.accessToken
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

        try {
            const refreshed = await refreshAccessToken(auth.refreshToken)
            setStoredAuth(refreshed)
            originalRequest.headers.Authorization = `Bearer ${refreshed.accessToken}`
            return api(originalRequest)
        } catch (refreshError) {
            clearStoredAuth()
            return Promise.reject(refreshError)
        }
    }
)

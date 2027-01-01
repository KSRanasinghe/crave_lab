import axios, { isAxiosError } from "axios"
import toast from "react-hot-toast"
import { clearLogin, getAccessToken, getLogin, isLoggedIn, saveLogin } from "@/lib/auth-storage"
import type { CustomerLogin } from "@/types/customer"

// Every call to the backend starts from this address.
export const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
})

// These calls are only for a logged-in customer.
const isCustomerCall = (url?: string) => url?.startsWith("/api/customer/")

// Runs before every call: adds the login token, so the backend knows who is asking.
api.interceptors.request.use((config) => {
    const token = getAccessToken()
    if (token && isCustomerCall(config.url)) config.headers.Authorization = `Bearer ${token}`
    return config
})

// Tells the backend to stop accepting this refresh token.
function cancelToken(refreshToken: string) {
    // If this fails, the customer is still logged out in this browser.
    api.post("/api/auth/logout", { refreshToken }).catch(() => {})
}

export function logOut() {
    const login = getLogin()
    clearLogin()
    if (login) cancelToken(login.refreshToken)
}

// A refresh token works only once, so calls that fail together share one refresh.
let refreshing: Promise<void> | null = null

function refreshLogin() {
    refreshing ??= api
        .post<CustomerLogin>("/api/auth/refresh", { refreshToken: getLogin()?.refreshToken })
        .then(({ data }) => {
            // They may have logged out while we were waiting.
            if (isLoggedIn()) saveLogin(data)
            else cancelToken(data.refreshToken)
        })
        .finally(() => (refreshing = null))
    return refreshing
}

// Runs when a call fails: 401 means the access token has ended.
api.interceptors.response.use(undefined, async (error) => {
    const request = error.config
    const tokenEnded = error.response?.status === 401 && isCustomerCall(request?.url)
    if (!tokenEnded || request.retried || !getLogin()) throw error

    try {
        await refreshLogin()
    } catch (refreshError) {
        if (isAxiosError(refreshError) && refreshError.response?.status === 401) {
            clearLogin()
            toast.error("Please log in again.", { id: "account" })
        }
        throw refreshError
    }

    // Try the same call again, only once.
    request.retried = true
    return api(request)
})

// The backend's own message, or a general one if it didn't answer.
export function errorMessage(error: unknown): string {
    return (isAxiosError(error) ? error.response?.data?.message : null) ?? "Something went wrong. Please try again."
}

// How long the backend asks us to wait, or 0.
export function waitSeconds(error: unknown): number {
    return (isAxiosError(error) ? error.response?.data?.retryAfterSeconds : null) ?? 0
}

import axios, { isAxiosError } from "axios"
import toast from "react-hot-toast"
import { clearLogin, getAccessToken } from "@/lib/auth-storage"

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

// Runs when a call fails: 401 means the login has ended.
api.interceptors.response.use(undefined, (error) => {
    if (isAxiosError(error) && error.response?.status === 401 && isCustomerCall(error.config?.url)) {
        clearLogin()
        toast.error("Please log in again.", { id: "account" })
    }
    return Promise.reject(error)
})

// The backend's own message, or a general one if it didn't answer.
export function errorMessage(error: unknown): string {
    return (isAxiosError(error) ? error.response?.data?.message : null) ?? "Something went wrong. Please try again."
}

// How long the backend asks us to wait, or 0.
export function waitSeconds(error: unknown): number {
    return (isAxiosError(error) ? error.response?.data?.retryAfterSeconds : null) ?? 0
}

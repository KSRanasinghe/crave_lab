import axios, { isAxiosError } from "axios"

// Every call to the backend starts from this address.
export const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
})

// The backend's own message, or a general one if it didn't answer.
export function errorMessage(error: unknown): string {
    return (isAxiosError(error) ? error.response?.data?.message : null) ?? "Something went wrong. Please try again."
}

// How long the backend asks us to wait, or 0.
export function waitSeconds(error: unknown): number {
    return (isAxiosError(error) ? error.response?.data?.retryAfterSeconds : null) ?? 0
}

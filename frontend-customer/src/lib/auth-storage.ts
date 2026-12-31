import type { CustomerLogin } from "@/types/customer"

const STORAGE_KEY = "crave-lab-customer-auth"

// Sent when someone logs in or out, so the header can update itself.
export const LOGIN_CHANGED = "crave-lab-login-changed"

export function isLoggedIn() {
    return localStorage.getItem(STORAGE_KEY) !== null
}

// Reads the saved login: both tokens and the customer.
export function getLogin(): CustomerLogin | null {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : null
}

export function getAccessToken() {
    return getLogin()?.accessToken
}

// Kept in the browser, so a page reload doesn't log the customer out.
export function saveLogin(login: CustomerLogin) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(login))
    window.dispatchEvent(new Event(LOGIN_CHANGED))
}

export function clearLogin() {
    localStorage.removeItem(STORAGE_KEY)
    window.dispatchEvent(new Event(LOGIN_CHANGED))
}

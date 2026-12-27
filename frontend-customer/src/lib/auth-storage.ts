import type { CustomerLogin } from "@/types/customer"

const STORAGE_KEY = "crave-lab-customer-auth"

// Sent when someone logs in, so the header can update itself.
export const LOGIN_CHANGED = "crave-lab-login-changed"

export function isLoggedIn() {
    return localStorage.getItem(STORAGE_KEY) !== null
}

// Kept in the browser, so a page reload doesn't log the customer out.
export function saveLogin(login: CustomerLogin) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(login))
    window.dispatchEvent(new Event(LOGIN_CHANGED))
}

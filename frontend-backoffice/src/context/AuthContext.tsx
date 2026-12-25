import { useEffect, useState } from "react"
import { api, refreshAuth } from "@/lib/api"
import {
    clearStoredAuth,
    getStoredAuth,
    isAccessTokenExpired,
    onAuthChangedInOtherTab,
    onAuthCleared,
    setStoredAuth,
    type StoredAuth,
} from "@/lib/auth-storage"
import type { LoginResponse } from "@/types/auth"
import { AuthContext } from "@/context/auth-context"

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [auth, setAuth] = useState<StoredAuth | null>(() => getStoredAuth())

    // api.ts's interceptor clears storage on a dead session but can't reach
    // this component's state directly - it tells us via this event instead.
    useEffect(() => onAuthCleared(() => setAuth(null)), [])

    // Keep this tab the same as the others.
    useEffect(() => onAuthChangedInOtherTab(() => setAuth(getStoredAuth())), [])

    // Pages like Home don't always make an API call, so a fully expired
    // session could otherwise sit unnoticed forever. Check once on load and
    // refresh right away if the access token has already expired.
    useEffect(() => {
        const stored = getStoredAuth()
        if (!stored || !isAccessTokenExpired(stored)) return

        // A refused refresh already logs out by itself. If the server is only
        // unreachable, stay logged in and let the next request try again.
        refreshAuth(stored.accessToken).then(setAuth).catch(() => {})
    }, [])

    async function login(username: string, password: string) {
        const { data } = await api.post<LoginResponse>("/api/backoffice/auth/login", { username, password })
        setStoredAuth(data)
        setAuth(data)
    }

    function logout() {
        clearStoredAuth()
        setAuth(null)
    }

    return <AuthContext.Provider value={{ auth, login, logout }}>{children}</AuthContext.Provider>
}

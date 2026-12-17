import { useState } from "react"
import { api } from "@/lib/api"
import { clearStoredAuth, getStoredAuth, setStoredAuth, type StoredAuth } from "@/lib/auth-storage"
import type { LoginResponse } from "@/types/auth"
import { AuthContext } from "@/context/auth-context"

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [auth, setAuth] = useState<StoredAuth | null>(() => getStoredAuth())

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

import { createContext, useContext } from "react"
import type { StoredAuth } from "@/lib/auth-storage"

export type AuthContextValue = {
    auth: StoredAuth | null
    login: (username: string, password: string) => Promise<void>
    logout: () => void
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function useAuth() {
    const context = useContext(AuthContext)
    if (context === undefined) throw new Error("useAuth must be used within an AuthProvider")
    return context
}

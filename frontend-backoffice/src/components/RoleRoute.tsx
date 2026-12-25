import { Navigate, Outlet } from "react-router"
import { useAuth } from "@/context/auth-context"
import type { BackofficeRole } from "@/types/auth"

// Blocks access to anything nested under it unless the logged-in staff
// member's role is in the allowed list - used for role-specific screens
// (e.g. only Super Admin can reach /revenue). Assumes it's already inside
// a ProtectedRoute, so `auth` is always present here.
export default function RoleRoute({ allow }: { allow: BackofficeRole[] }) {
    const { auth } = useAuth()

    if (!auth || !allow.includes(auth.role)) return <Navigate to="/" replace />

    return <Outlet />
}

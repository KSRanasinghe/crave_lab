import { Navigate, Outlet } from "react-router"
import { useAuth } from "@/context/auth-context"

// Blocks access to anything nested under it unless the user is logged in.
export default function ProtectedRoute() {
    const { auth } = useAuth()

    if (!auth) return <Navigate to="/login" replace />

    return <Outlet />
}

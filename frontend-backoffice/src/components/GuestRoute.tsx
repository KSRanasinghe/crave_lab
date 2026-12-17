import { Navigate, Outlet } from "react-router"
import { useAuth } from "@/context/auth-context"

// Sends an already-logged-in user away from pages like /login.
export default function GuestRoute() {
    const { auth } = useAuth()

    if (auth) return <Navigate to="/" replace />

    return <Outlet />
}

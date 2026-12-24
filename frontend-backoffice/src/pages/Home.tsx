import { useAuth } from "@/context/auth-context"
import KitchenDashboard from "./KitchenDashboard"
import CashierDashboard from "./CashierDashboard"
import SuperAdminDashboard from "./SuperAdminDashboard"

// Dashboard landing page - each role has its own.
export default function Home() {
    const { auth } = useAuth()
    if (auth?.role === "KITCHEN") return <KitchenDashboard />
    if (auth?.role === "CASHIER") return <CashierDashboard />
    return <SuperAdminDashboard />
}

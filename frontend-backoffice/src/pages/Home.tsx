import { useAuth } from "@/context/auth-context"
import KitchenDashboard from "./KitchenDashboard"
import CashierDashboard from "./CashierDashboard"

// Dashboard landing page. Kitchen (#40) and Cashier (#39) each have their own
// full dashboard - Super Admin's real widgets (orders overview, revenue
// snapshot, etc.) are added in a later feature branch (#58).
export default function Home() {
    const { auth } = useAuth()
    if (auth?.role === "KITCHEN") return <KitchenDashboard />
    if (auth?.role === "CASHIER") return <CashierDashboard />

    return (
        <div>
            <h1 className="text-2xl font-semibold">Welcome back, {auth?.username}</h1>
            <p className="text-muted-foreground mt-1">
                Use the menu to get to your tools - more will show up here as the dashboard grows.
            </p>
        </div>
    )
}

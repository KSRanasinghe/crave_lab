import { useAuth } from "@/context/auth-context"
import KitchenDashboard from "./KitchenDashboard"

// Dashboard landing page. Kitchen has its own full dashboard (#40) - Cashier's
// and Super Admin's real widgets (orders overview, revenue snapshot, etc.)
// are added in later feature branches (#39, #58).
export default function Home() {
    const { auth } = useAuth()
    if (auth?.role === "KITCHEN") return <KitchenDashboard />

    return (
        <div>
            <h1 className="text-2xl font-semibold">Welcome back, {auth?.username}</h1>
            <p className="text-muted-foreground mt-1">
                Use the menu to get to your tools - more will show up here as the dashboard grows.
            </p>
        </div>
    )
}

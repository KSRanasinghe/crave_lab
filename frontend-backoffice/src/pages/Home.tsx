import { useAuth } from "@/context/auth-context"

// Dashboard landing page. Real per-role widgets (orders overview, revenue
// snapshot, etc.) are added in later feature branches (#38-40) - this just
// gives a welcoming home for now, inside the shared Layout shell.
export default function Home() {
    const { auth } = useAuth()

    return (
        <div>
            <h1 className="text-2xl font-semibold">Welcome back, {auth?.username}</h1>
            <p className="text-muted-foreground mt-1">
                Use the menu to get to your tools - more will show up here as the dashboard grows.
            </p>
        </div>
    )
}

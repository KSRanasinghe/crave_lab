import { Button } from "@/components/ui/button"
import { useAuth } from "@/context/auth-context"

// Placeholder home page - real dashboard screens (per role) are added in
// later feature branches (#38-40). This just proves login/logout works.
export default function Home() {
    const { auth, logout } = useAuth()

    return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-4">
            <h1 className="text-2xl font-semibold">Crave Lab - Back Office</h1>
            <p className="text-muted-foreground">
                Signed in as <span className="text-foreground font-medium">{auth?.username}</span> ({auth?.role})
            </p>
            <Button variant="outline" onClick={logout}>
                Log out
            </Button>
        </div>
    )
}

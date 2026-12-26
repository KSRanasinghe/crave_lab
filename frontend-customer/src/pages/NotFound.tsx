import { Link } from "react-router"
import { Button } from "@/components/ui/button"

export default function NotFound() {
    return (
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 py-24 text-center">
            <h1 className="text-3xl font-bold">We can't find that page</h1>
            <p className="text-muted-foreground">It may have moved, or it isn't ready yet.</p>
            <Button asChild size="lg" className="px-5">
                <Link to="/">Back to Home</Link>
            </Button>
        </div>
    )
}

import { RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"

// Shown when a page couldn't load its data, instead of loading forever.
export default function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
    return (
        <div className="flex flex-col items-center gap-3 rounded-lg border p-6 text-center">
            <p className="text-muted-foreground">{message}</p>
            <Button type="button" variant="outline" size="sm" onClick={onRetry}>
                <RefreshCw className="size-4" />
                Try again
            </Button>
        </div>
    )
}

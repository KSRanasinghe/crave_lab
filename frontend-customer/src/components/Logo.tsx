import { Link } from "react-router"
import { UtensilsCrossed } from "lucide-react"

export default function Logo() {
    return (
        <Link to="/" className="font-display flex items-center gap-3 text-2xl tracking-wide uppercase md:text-3xl">
            <span className="bg-primary text-primary-foreground grid size-10 place-items-center rounded-xl md:size-12">
                <UtensilsCrossed className="size-5 md:size-6" />
            </span>
            Crave Lab
        </Link>
    )
}

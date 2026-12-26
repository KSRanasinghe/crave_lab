import { Link, NavLink } from "react-router"
import { ArrowRight } from "lucide-react"
import { NAV_LINKS } from "@/lib/nav-links"
import { cn } from "@/lib/utils"

export default function Footer() {
    return (
        <footer className="bg-card overflow-hidden px-4 pt-14 pb-28 md:px-10 md:pb-8 xl:px-16">
            <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
                <div>
                    <p className="font-display text-4xl uppercase md:text-5xl">Hungry already?</p>
                    <Link
                        to="/menu"
                        className="text-primary mt-3 inline-flex items-center gap-2 py-1 font-semibold hover:underline"
                    >
                        Order now
                        <ArrowRight className="size-4" />
                    </Link>
                </div>

                <nav aria-label="Footer" className="flex flex-col items-start gap-3 md:flex-row md:gap-8">
                    {NAV_LINKS.map((link) => (
                        <NavLink
                            key={link.to}
                            to={link.to}
                            className={({ isActive }) =>
                                cn(
                                    "hover:text-primary py-1 font-medium whitespace-nowrap transition-colors",
                                    isActive && "text-primary"
                                )
                            }
                        >
                            {link.label}
                        </NavLink>
                    ))}
                </nav>
            </div>

            {/* Big name, only for looks. Clicks pass through it, or it would cover the links above. */}
            <p
                aria-hidden="true"
                className="font-display pointer-events-none mt-12 text-center text-transparent [-webkit-text-stroke:1px_white] md:[-webkit-text-stroke:2px_white] text-[22.4vw] leading-none whitespace-nowrap uppercase select-none"
            >
                Crave Lab
            </p>

            <div className="text-muted-foreground mt-8 flex flex-col items-center gap-3 border-t pt-6 text-sm md:flex-row md:justify-between">
                <p>© {new Date().getFullYear()} Crave Lab. All rights reserved.</p>
                <NavLink
                    to="/terms"
                    className={({ isActive }) =>
                        cn("hover:text-foreground py-1 transition-colors", isActive && "text-primary")
                    }
                >
                    Terms & Conditions
                </NavLink>
            </div>
        </footer>
    )
}

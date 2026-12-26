import { NavLink, useLocation } from "react-router"
import { ShoppingCart } from "lucide-react"
import { NAV_LINKS } from "@/lib/nav-links"
import { cn } from "@/lib/utils"

const itemStyle =
    "flex h-13 flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:h-11 md:flex-row md:gap-2 md:px-5 md:text-sm"

// Phones: a bar at the bottom of the screen. Larger screens: at the top, and on Home it follows the scroll.
export default function NavIsland() {
    const isHome = useLocation().pathname === "/"
    // Always 0 for now. The real number comes when we build the cart.
    const cartCount = 0

    return (
        <nav
            aria-label="Main"
            className={cn(
                "bg-primary text-primary-foreground fixed inset-x-3 bottom-3 z-40 grid grid-cols-5 gap-1 rounded-2xl p-1.5 shadow-xl shadow-black/50 md:inset-x-auto md:bottom-auto md:flex md:self-center",
                isHome ? "md:sticky md:top-4" : "md:static"
            )}
        >
            {NAV_LINKS.map(({ to, label, icon: Icon }) => (
                <NavLink
                    key={to}
                    to={to}
                    className={({ isActive }) =>
                        cn(itemStyle, isActive ? "bg-black text-white" : "hover:bg-black/10")
                    }
                >
                    <Icon className="size-5 md:hidden" />
                    {label}
                </NavLink>
            ))}

            <NavLink
                to="/cart"
                aria-label={`Cart, ${cartCount} items`}
                className={({ isActive }) =>
                    cn(itemStyle, "md:gap-3.5", isActive ? "bg-black text-white" : "hover:bg-black/10")
                }
            >
                {({ isActive }) => (
                    <>
                        <span className="relative">
                            <ShoppingCart className="size-5" />
                            {/* On the Cart page the button is black, so the label turns orange. */}
                            <span
                                className={cn(
                                    "absolute -top-1.5 -right-2.5 grid h-4 min-w-4 place-items-center rounded-[5px] px-1 text-[10px] leading-none font-bold",
                                    isActive ? "bg-primary text-black" : "bg-black text-white"
                                )}
                            >
                                {cartCount > 9 ? "9+" : cartCount}
                            </span>
                        </span>
                        Cart
                    </>
                )}
            </NavLink>
        </nav>
    )
}

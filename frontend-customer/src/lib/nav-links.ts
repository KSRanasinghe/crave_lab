import { House, Info, Phone, UtensilsCrossed } from "lucide-react"

// The main pages. The nav island and the footer both read this list.
export const NAV_LINKS = [
    { to: "/", label: "Home", icon: House },
    { to: "/menu", label: "Menu", icon: UtensilsCrossed },
    { to: "/about", label: "About Us", icon: Info },
    { to: "/contact", label: "Contact", icon: Phone },
]

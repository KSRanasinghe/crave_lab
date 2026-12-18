import { ClipboardList, History, LayoutDashboard, Package, Settings, Tag, TrendingUp, Users, ChefHat, type LucideIcon } from "lucide-react"
import type { BackofficeRole } from "@/types/auth"

export type NavItem = {
    to: string
    label: string
    icon: LucideIcon
    roles: BackofficeRole[]
}

// Mirrors the @PreAuthorize roles on the matching backend controllers -
// keep this in sync if a role requirement changes there.
export const NAV_ITEMS: NavItem[] = [
    { to: "/", label: "Dashboard", icon: LayoutDashboard, roles: ["SUPER_ADMIN", "CASHIER", "KITCHEN"] },
    { to: "/orders", label: "Orders", icon: ClipboardList, roles: ["SUPER_ADMIN", "CASHIER", "KITCHEN"] },
    { to: "/revenue", label: "Revenue", icon: TrendingUp, roles: ["SUPER_ADMIN"] },
    { to: "/menu", label: "Menu", icon: ChefHat, roles: ["SUPER_ADMIN"] },
    { to: "/promotions", label: "Promotions", icon: Tag, roles: ["SUPER_ADMIN"] },
    { to: "/accounts", label: "Accounts", icon: Users, roles: ["SUPER_ADMIN"] },
    { to: "/activity-log", label: "Activity Log", icon: History, roles: ["SUPER_ADMIN"] },
    { to: "/settings", label: "Settings", icon: Settings, roles: ["SUPER_ADMIN"] },
    { to: "/stock", label: "Stock", icon: Package, roles: ["KITCHEN"] },
]

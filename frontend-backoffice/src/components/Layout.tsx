import { useMatch, NavLink, Outlet } from "react-router"
import { LogOut, Moon, Sun, UtensilsCrossed } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarHeader,
    SidebarInset,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarProvider,
    SidebarTrigger,
} from "@/components/ui/sidebar"
import { useAuth } from "@/context/auth-context"
import { useTheme } from "@/components/theme-provider"
import { NAV_ITEMS, type NavItem } from "@/lib/nav-items"

// Nice-to-read label for a role, e.g. "SUPER_ADMIN" -> "Super Admin".
function formatRole(role: string) {
    return role
        .toLowerCase()
        .split("_")
        .map((word) => word[0].toUpperCase() + word.slice(1))
        .join(" ")
}

// Lets react-router decide what counts as "on this page" instead of a
// hand-rolled string check - it matches on real path segments, so e.g.
// "/orders" won't also light up for an unrelated "/orders-archive".
function NavItemLink({ to, label, icon: Icon }: NavItem) {
    const match = useMatch(to === "/" ? "/" : `${to}/*`)

    return (
        <SidebarMenuItem>
            <SidebarMenuButton
                asChild
                isActive={!!match}
                tooltip={label}
                className="data-active:bg-sidebar-primary! data-active:text-sidebar-primary-foreground!"
            >
                <NavLink to={to}>
                    <Icon />
                    <span>{label}</span>
                </NavLink>
            </SidebarMenuButton>
        </SidebarMenuItem>
    )
}

// Kitchen has one all-in-one dashboard page, so it gets no sidebar - just a
// slim header with the same theme/logout controls.
function KitchenLayout({ onToggleTheme }: { onToggleTheme: () => void }) {
    const { logout } = useAuth()

    return (
        <div className="flex min-h-svh flex-col">
            <header className="flex items-center justify-between border-b px-4 py-3">
                <div className="flex items-center gap-2 font-semibold">
                    <UtensilsCrossed className="text-primary size-5 shrink-0" />
                    <span>Crave Lab</span>
                </div>

                <div className="flex items-center gap-2">
                    <Button type="button" variant="ghost" size="icon" aria-label="Toggle theme" onClick={onToggleTheme}>
                        <Sun className="size-4 scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
                        <Moon className="absolute size-4 scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
                    </Button>
                    <Button variant="outline" size="sm" className="gap-2" onClick={logout}>
                        <LogOut className="size-4" />
                        Log out
                    </Button>
                </div>
            </header>

            {/* A second row, styled like tabs - Kitchen only has two pages,
                so a full sidebar would be overkill, but it still needs a way
                to switch between them. */}
            <nav className="flex gap-1 border-b px-4">
                <NavLink
                    to="/"
                    end
                    className={({ isActive }) =>
                        `border-b-2 px-3 py-2 text-sm font-medium ${isActive ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`
                    }
                >
                    Dashboard
                </NavLink>
                <NavLink
                    to="/stock"
                    className={({ isActive }) =>
                        `border-b-2 px-3 py-2 text-sm font-medium ${isActive ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`
                    }
                >
                    Stock
                </NavLink>
            </nav>

            <main className="min-w-0 flex-1 p-4 md:p-6">
                <Outlet />
            </main>
        </div>
    )
}

export default function Layout() {
    const { auth, logout } = useAuth()
    const { theme, setTheme } = useTheme()
    const toggleTheme = () => setTheme(theme === "dark" ? "light" : "dark")

    if (auth?.role === "KITCHEN") return <KitchenLayout onToggleTheme={toggleTheme} />

    const items = NAV_ITEMS.filter((item) => auth && item.roles.includes(auth.role))

    return (
        <SidebarProvider>
            <Sidebar collapsible="icon">
                <SidebarHeader>
                    <div className="flex items-center gap-2 px-2 py-1 font-semibold">
                        <UtensilsCrossed className="text-primary size-5 shrink-0" />
                        <span className="group-data-[collapsible=icon]:hidden">Crave Lab</span>
                    </div>
                </SidebarHeader>

                <SidebarContent>
                    <SidebarGroup>
                        <SidebarMenu>
                            {items.map((item) => (
                                <NavItemLink key={item.to} {...item} />
                            ))}
                        </SidebarMenu>
                    </SidebarGroup>
                </SidebarContent>

                <SidebarFooter>
                    <div className="flex items-center gap-2 px-2 py-1 group-data-[collapsible=icon]:hidden">
                        <div className="bg-sidebar-primary/15 text-sidebar-primary flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold">
                            {auth?.username?.[0]?.toUpperCase()}
                        </div>
                        <div className="min-w-0">
                            <p className="truncate text-sm font-medium">{auth?.username}</p>
                            <p className="text-muted-foreground text-xs">{auth ? formatRole(auth.role) : ""}</p>
                        </div>
                    </div>
                    <Button
                        variant="outline"
                        size="sm"
                        className="w-full justify-start gap-2 group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:p-2!"
                        onClick={logout}
                    >
                        <LogOut className="size-4 shrink-0" />
                        <span className="group-data-[collapsible=icon]:hidden">Log out</span>
                    </Button>
                </SidebarFooter>
            </Sidebar>

            <SidebarInset>
                <header className="flex items-center justify-between border-b px-4 py-3">
                    <SidebarTrigger />
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label="Toggle theme"
                        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                    >
                        <Sun className="size-4 scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
                        <Moon className="absolute size-4 scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
                    </Button>
                </header>

                <main className="min-w-0 flex-1 p-4 md:p-6">
                    <Outlet />
                </main>
            </SidebarInset>
        </SidebarProvider>
    )
}

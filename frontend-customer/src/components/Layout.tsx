import { Outlet, ScrollRestoration } from "react-router"
import Header from "@/components/Header"
import NavIsland from "@/components/NavIsland"
import Footer from "@/components/Footer"

// The frame around every page. <Outlet /> is where the current page shows.
export default function Layout() {
    return (
        <div className="flex min-h-svh flex-col">
            <Header />
            <NavIsland />
            <main className="flex-1">
                <Outlet />
            </main>
            <Footer />
            <ScrollRestoration />
        </div>
    )
}

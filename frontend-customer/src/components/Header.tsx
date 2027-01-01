import { Link } from "react-router"
import { User } from "lucide-react"
import AccountMenu from "@/components/AccountMenu"
import Logo from "@/components/Logo"
import { useLoggedIn } from "@/hooks/use-logged-in"

export default function Header() {
    const loggedIn = useLoggedIn()

    return (
        <header className="relative z-30 flex h-20 items-center justify-between px-4 md:h-24 md:px-10 xl:px-16">
            <Logo />

            {loggedIn ? (
                <AccountMenu />
            ) : (
                <Link
                    to="/login"
                    className="flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-black transition-colors hover:bg-white/85"
                >
                    <User className="size-4" />
                    Login
                </Link>
            )}
        </header>
    )
}

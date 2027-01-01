import toast from "react-hot-toast"
import { LogOut, MapPin, User, UserCheck } from "lucide-react"
import { Link, useNavigate } from "react-router"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { clearLogin } from "@/lib/auth-storage"

const itemStyle = "cursor-pointer gap-3 rounded-lg px-3 py-2.5"

// The orange account button and its small menu.
export default function AccountMenu() {
    const navigate = useNavigate()

    function handleLogOut() {
        // flushSync opens Home at once, before Profile can send them to Login.
        navigate("/", { flushSync: true })
        clearLogin()
        toast.success("You are logged out.", { id: "account" })
    }

    return (
        <DropdownMenu modal={false}>
            {/* Only an icon, so the label is for screen readers. */}
            <DropdownMenuTrigger
                aria-label="Your account"
                className="bg-primary text-primary-foreground hover:bg-primary/85 grid size-11 cursor-pointer place-items-center rounded-full transition-colors"
            >
                <UserCheck className="size-5" />
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" sideOffset={8} className="w-44 rounded-xl p-1.5">
                <DropdownMenuItem asChild className={itemStyle}>
                    <Link to="/profile">
                        <User />
                        Profile
                    </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className={itemStyle}>
                    <Link to="/addresses">
                        <MapPin />
                        Addresses
                    </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onSelect={handleLogOut} className={itemStyle}>
                    <LogOut />
                    Log out
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

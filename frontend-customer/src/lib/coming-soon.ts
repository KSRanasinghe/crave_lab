import toast from "react-hot-toast"

// The cart and login are built later.
export function showComingSoon() {
    toast("Online ordering is coming soon", { id: "coming-soon" })
}

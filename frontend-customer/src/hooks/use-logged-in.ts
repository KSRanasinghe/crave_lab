import { useEffect, useState } from "react"
import { isLoggedIn, LOGIN_CHANGED } from "@/lib/auth-storage"

// True while a customer is logged in. Updates by itself when that changes.
export function useLoggedIn() {
    const [loggedIn, setLoggedIn] = useState(isLoggedIn)

    useEffect(() => {
        const update = () => setLoggedIn(isLoggedIn())
        window.addEventListener(LOGIN_CHANGED, update)
        // The browser sends "storage" when another tab logs in.
        window.addEventListener("storage", update)
        return () => {
            window.removeEventListener(LOGIN_CHANGED, update)
            window.removeEventListener("storage", update)
        }
    }, [])

    return loggedIn
}

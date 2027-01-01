import { Navigate } from "react-router"
import AddressBook from "@/components/AddressBook"
import PageHeader from "@/components/PageHeader"
import { useLoggedIn } from "@/hooks/use-logged-in"

export default function Addresses() {
    const loggedIn = useLoggedIn()

    // Nobody is logged in, or the login has just ended.
    if (!loggedIn) return <Navigate to="/login" replace />

    return (
        <>
            <PageHeader page="Addresses" title="Your addresses" text="Tell us where to bring your food." />

            <section className="px-4 py-10 md:px-10 md:py-16">
                <AddressBook />
            </section>
        </>
    )
}

import { Navigate } from "react-router"
import PageHeader from "@/components/PageHeader"
import ProfileCard from "@/components/ProfileCard"
import { useLoggedIn } from "@/hooks/use-logged-in"

export default function Profile() {
    const loggedIn = useLoggedIn()

    // Nobody is logged in, or the login has just ended.
    if (!loggedIn) return <Navigate to="/login" replace />

    return (
        <>
            <PageHeader page="Profile" title="Your profile" text="We use these details for your orders." />

            <section className="px-4 py-10 md:px-10 md:py-16">
                <div className="mx-auto max-w-2xl">
                    <ProfileCard />
                </div>
            </section>
        </>
    )
}

import { Link } from "react-router"
import { ArrowRight } from "lucide-react"
import { EmptyPlate } from "@/components/LineArt"
import PageHeader from "@/components/PageHeader"

export default function NotFound() {
    return (
        <>
            <PageHeader page="Page not found" title="Page not found" text="It may have moved, or the address is wrong." />

            <section className="flex flex-col items-center px-4 py-12 text-center md:py-20">
                <EmptyPlate className="text-primary size-36 md:size-48" />
                <p className="mt-6 text-xl font-semibold md:text-2xl">Nothing on this plate.</p>
                <Link
                    to="/"
                    className="mt-7 inline-flex h-13 items-center gap-2 rounded-full bg-white px-7 font-semibold text-black transition-colors hover:bg-white/85"
                >
                    Back to Home
                    <ArrowRight className="size-5" />
                </Link>
            </section>
        </>
    )
}

import { useEffect } from "react"
import { Link } from "react-router"
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"

type PageHeaderProps = { page: string; title: string; text: string }

// The orange title section at the top of every page except Home.
export default function PageHeader({ page, title, text }: PageHeaderProps) {
    // The name in the browser tab. Leaving the page puts the normal name back.
    useEffect(() => {
        document.title = `${page} | Crave Lab`
        return () => {
            document.title = "Crave Lab"
        }
    }, [page])

    return (
        <section className="bg-primary text-primary-foreground mt-2 px-4 py-8 md:mt-8 md:px-10 md:py-12 xl:px-16">
            <Breadcrumb>
                <BreadcrumbList className="text-black/70">
                    <BreadcrumbItem>
                        <BreadcrumbLink asChild className="py-1 hover:text-black">
                            <Link to="/">Home</Link>
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbPage className="font-semibold text-black">{page}</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>

            <h1 className="font-display mt-3 text-[clamp(2.75rem,7vw,5.5rem)] leading-[1.06] uppercase">{title}</h1>
            <p className="mt-2 text-base font-medium text-balance md:mt-3 md:text-lg">{text}</p>
        </section>
    )
}

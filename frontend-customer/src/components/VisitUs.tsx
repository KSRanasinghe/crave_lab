import { Link } from "react-router"
import { ArrowRight, Clock, MapPin, Phone, type LucideIcon } from "lucide-react"
import PlaceMap from "@/components/PlaceMap"
import { CONTACT, PHONE_LINK } from "@/lib/contact"
import { cn } from "@/lib/utils"

export default function VisitUs() {
    return (
        <section className="grid items-center gap-10 px-4 py-16 md:px-10 md:py-24 xl:grid-cols-[1fr_2fr] xl:gap-14 xl:px-16">
            <div>
                <h2 className="font-display text-[clamp(2.75rem,5.6vw,5.5rem)] leading-[1.06] uppercase">
                    Come visit
                    <br />
                    <span className="text-primary">the lab.</span>
                </h2>
                <p className="mt-5 max-w-md text-lg leading-relaxed text-white/80">
                    Walk in and order at the counter, or pick up what you ordered online.
                </p>
                <Link
                    to="/contact"
                    className="mt-8 inline-flex h-13 items-center gap-2 rounded-full bg-white px-7 font-semibold text-black transition-colors hover:bg-white/85"
                >
                    Contact us
                    <ArrowRight className="size-5" />
                </Link>
            </div>

            {/* The map and the orange bar look like one card. Only the address may break into two lines. */}
            <div className="overflow-hidden rounded-2xl">
                <PlaceMap className="h-72 md:h-96" />
                <div className="bg-primary text-primary-foreground divide-y divide-black/20 sm:flex sm:divide-x sm:divide-y-0 sm:*:not-first:shrink-0">
                    <Detail icon={MapPin} label="Find us" text={CONTACT.address} />
                    <Detail icon={Clock} label="Open daily" text={CONTACT.hours} />
                    <Detail icon={Phone} label="Call us" text={CONTACT.phone} href={PHONE_LINK} />
                </div>
            </div>
        </section>
    )
}

type DetailProps = { icon: LucideIcon; label: string; text: string; href?: string }

// One part of the orange bar. With an href it becomes a link and turns black on hover.
function Detail({ icon: Icon, label, text, href }: DetailProps) {
    const Box = href ? "a" : "div"

    return (
        <Box
            href={href}
            className={cn(
                "flex grow items-center gap-3 px-4 py-4 lg:py-5 2xl:gap-4 2xl:px-6",
                href && "hover:text-primary transition-colors hover:bg-black"
            )}
        >
            <span className="text-primary grid size-10 shrink-0 place-items-center rounded-full bg-black 2xl:size-12">
                <Icon className="size-5" />
            </span>
            <span>
                <span className="block text-sm font-medium">{label}</span>
                <span className="font-display block text-xl leading-tight uppercase 2xl:text-2xl">{text}</span>
            </span>
        </Box>
    )
}

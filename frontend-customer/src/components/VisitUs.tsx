import { Link } from "react-router"
import { ArrowRight, Clock, MapPin, Phone, type LucideIcon } from "lucide-react"
import { useSeen } from "@/hooks/use-seen"
import { CONTACT, MAP_EMBED, MAP_LINK, PHONE_LINK } from "@/lib/contact"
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
                <Map />
                <div className="bg-primary text-primary-foreground divide-y divide-black/20 sm:flex sm:divide-x sm:divide-y-0 sm:*:not-first:shrink-0">
                    <Detail icon={MapPin} label="Find us" text={CONTACT.address} />
                    <Detail icon={Clock} label="Open daily" text={CONTACT.hours} />
                    <Detail icon={Phone} label="Call us" text={CONTACT.phone} href={PHONE_LINK} />
                </div>
            </div>
        </section>
    )
}

// The whole map is one link to Google Maps, so it never catches the page's scrolling.
function Map() {
    // The map starts loading when the visitor is 300 pixels away from it.
    const [box, near] = useSeen<HTMLAnchorElement>({ rootMargin: "300px" })

    return (
        <a
            ref={box}
            href={MAP_LINK}
            target="_blank"
            rel="noreferrer"
            aria-label="Open our place in Google Maps"
            className="group bg-card relative block h-72 overflow-hidden md:h-96"
        >
            {/* Bigger than the box at the top left, to hide the map's zoom buttons. */}
            <div className="pointer-events-none absolute -top-20 -left-12 right-0 bottom-0">
                {near && (
                    <iframe
                        src={MAP_EMBED}
                        title="Map"
                        tabIndex={-1}
                        className="size-full brightness-90 grayscale invert"
                    />
                )}
                <MapPin className="fill-primary absolute top-1/2 left-1/2 size-12 -translate-x-1/2 -translate-y-full text-black" />
            </div>
            <span className="group-hover:bg-primary absolute top-4 right-4 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black transition-colors">
                Open in Google Maps
            </span>
        </a>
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

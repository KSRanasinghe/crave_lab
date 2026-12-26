import { MapPin } from "lucide-react"
import { useSeen } from "@/hooks/use-seen"
import { MAP_EMBED, MAP_LINK } from "@/lib/contact"
import { cn } from "@/lib/utils"

// The whole map is one link to Google Maps, so it never catches the page's scrolling.
export default function PlaceMap({ className }: { className?: string }) {
    // The map starts loading when the visitor is 300 pixels away from it.
    const [box, near] = useSeen<HTMLAnchorElement>({ rootMargin: "300px" })

    return (
        <a
            ref={box}
            href={MAP_LINK}
            target="_blank"
            rel="noreferrer"
            aria-label="Open our place in Google Maps"
            className={cn("group bg-card relative block overflow-hidden", className)}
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

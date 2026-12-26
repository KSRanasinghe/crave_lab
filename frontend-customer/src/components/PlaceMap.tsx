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
            {near && <iframe src={MAP_EMBED} title="Map" tabIndex={-1} className="pointer-events-none size-full" />}
            <span className="group-hover:bg-primary absolute top-4 right-4 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black transition-colors">
                Open in Google Maps
            </span>
        </a>
    )
}

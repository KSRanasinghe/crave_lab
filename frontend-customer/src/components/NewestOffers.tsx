import { useEffect, useState } from "react"
import { Link } from "react-router"
import { ArrowRight } from "lucide-react"
import OfferCard from "@/components/OfferCard"
import { api } from "@/lib/api"
import type { ComboOffer } from "@/types/combo-offer"

export default function NewestOffers() {
    // null means "still loading".
    const [offers, setOffers] = useState<ComboOffer[] | null>(null)

    useEffect(() => {
        api.get<ComboOffer[]>("/api/public/combo-offers")
            // The backend sends the oldest first, so the last two are the newest.
            .then((response) => setOffers(response.data.slice(-2).reverse()))
            .catch(() => setOffers([]))
    }, [])

    // No offers, or the backend is down: leave the section out.
    if (offers?.length === 0) return null

    return (
        <section className="grid items-center gap-8 px-4 pt-6 pb-16 md:px-10 md:pb-24 xl:grid-cols-[minmax(15rem,1fr)_minmax(0,66rem)] xl:px-16">
            <div>
                <h2 className="font-display text-[clamp(2.75rem,7vw,4.5rem)] leading-[1.06] uppercase 2xl:text-[5.5rem]">
                    Hot new <span className="text-primary xl:block">offers</span>
                </h2>
                <p className="mt-4 max-w-md text-lg leading-relaxed text-white/80">
                    Our newest combos, made for sharing. Pick one and dinner is sorted.
                </p>
                <Link
                    to="/menu"
                    className="mt-6 inline-flex h-13 items-center gap-2 rounded-full bg-white px-7 font-semibold whitespace-nowrap text-black transition-colors hover:bg-white/85 xl:mt-8"
                >
                    See all offers
                    <ArrowRight className="size-5" />
                </Link>
            </div>

            <div className="flex flex-col gap-5 md:flex-row">
                {offers ? (
                    offers.map((offer) => <OfferCard key={offer.uuid} offer={offer} />)
                ) : (
                    <>
                        <LoadingCard />
                        <LoadingCard />
                    </>
                )}
            </div>
        </section>
    )
}

// A grey box with the size of a card, shown while the offers load.
function LoadingCard() {
    return (
        <div className="bg-card animate-pulse rounded-2xl md:w-1/2" aria-hidden="true">
            <div className="aspect-4/3" />
            <div className="h-19 md:h-21" />
        </div>
    )
}

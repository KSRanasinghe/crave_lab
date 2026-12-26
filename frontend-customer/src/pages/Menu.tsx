import { useEffect, useState } from "react"
import type { ReactNode } from "react"
import { BadgePercent } from "lucide-react"
import { useSearchParams } from "react-router"
import DishCard from "@/components/DishCard"
import OfferCard from "@/components/OfferCard"
import PageHeader from "@/components/PageHeader"
import { api } from "@/lib/api"
import { cn } from "@/lib/utils"
import type { ComboOffer } from "@/types/combo-offer"
import type { MenuItem } from "@/types/menu-item"

const OFFERS = "Offers"

export default function Menu() {
    // null means "still loading".
    const [items, setItems] = useState<MenuItem[] | null>(null)
    const [offers, setOffers] = useState<ComboOffer[] | null>(null)
    const [failed, setFailed] = useState(false)
    // The open tab is kept in the address, like /menu?tab=Offers.
    const [params, setParams] = useSearchParams()

    useEffect(() => {
        api.get<MenuItem[]>("/api/public/menu-items")
            .then((response) => setItems(response.data))
            .catch(() => setFailed(true))

        // If the offers can't load, their tab just stays hidden.
        api.get<ComboOffer[]>("/api/public/combo-offers")
            .then((response) => setOffers(response.data))
            .catch(() => setOffers([]))
    }, [])

    // A Set keeps each category name only once.
    const categories = [...new Set(items?.map((item) => item.categoryName))]
    const tabs = offers?.length ? [...categories, OFFERS] : categories
    const askedTab = params.get("tab")
    // A wrong or missing tab name opens the first category.
    const tab = tabs.find((name) => name === askedTab) ?? categories[0]
    const shownItems = items?.filter((item) => item.categoryName === tab)
    const loading = !items || (askedTab === OFFERS && !offers)

    function openTab(name: string) {
        setParams({ tab: name }, { replace: true, preventScrollReset: true })
    }

    return (
        <>
            <PageHeader page="Menu" title="Our menu" text="Every dish is cooked after you order it. Pick your favourite." />

            <section className="px-4 pt-6 pb-16 md:px-10 md:pt-10 md:pb-24 xl:px-16">
                {/* On phones this row can be swiped. min-h keeps its place while the dishes load. */}
                <div
                    role="group"
                    aria-label="Categories"
                    className="-mx-4 flex min-h-13 gap-1.5 overflow-x-auto px-4 py-1 [scrollbar-width:none] md:mx-0 md:gap-2 md:px-0"
                >
                    {categories.map((name) => (
                        <TabButton key={name} active={tab === name} onClick={() => openTab(name)}>
                            {name}
                        </TabButton>
                    ))}
                    {categories.length > 0 && tabs.includes(OFFERS) && (
                        <TabButton isOffer active={tab === OFFERS} onClick={() => openTab(OFFERS)}>
                            <BadgePercent className="size-5" />
                            {OFFERS}
                        </TabButton>
                    )}
                </div>

                {failed ? (
                    <Message text="We couldn't load the menu. Please check your internet and try again." canRetry />
                ) : items?.length === 0 ? (
                    <Message text="There are no dishes right now. Please come back soon." />
                ) : (
                    <div className="mt-5 grid gap-4 sm:grid-cols-2 md:mt-8 md:gap-5 lg:grid-cols-3 2xl:grid-cols-4">
                        {loading
                            ? Array.from({ length: 8 }, (_, index) => <LoadingCard key={index} />)
                            : tab === OFFERS
                              ? offers?.map((offer) => <OfferCard key={offer.uuid} offer={offer} />)
                              : shownItems?.map((item) => <DishCard key={item.uuid} item={item} />)}
                    </div>
                )}
            </section>
        </>
    )
}

type TabButtonProps = { active: boolean; isOffer?: boolean; onClick: () => void; children: ReactNode }

// The chosen tab is orange. The offers tab is white, so it stands out from the categories.
function TabButton({ active, isOffer, onClick, children }: TabButtonProps) {
    return (
        <button
            type="button"
            aria-pressed={active}
            onClick={onClick}
            className={cn(
                "flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-3.5 text-sm font-semibold transition-colors md:px-6",
                active
                    ? "bg-primary text-primary-foreground"
                    : isOffer
                      ? "bg-white text-black hover:bg-white/85"
                      : "bg-card hover:bg-white/15"
            )}
        >
            {children}
        </button>
    )
}

function Message({ text, canRetry }: { text: string; canRetry?: boolean }) {
    return (
        <div className="bg-card mt-2 flex flex-col items-center gap-5 rounded-2xl px-6 py-16 text-center">
            <p className="text-lg">{text}</p>
            {canRetry && (
                <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="h-11 cursor-pointer rounded-full bg-white px-6 text-sm font-semibold text-black transition-colors hover:bg-white/85"
                >
                    Try again
                </button>
            )}
        </div>
    )
}

// A grey box with the size of a card, shown while the dishes load.
function LoadingCard() {
    return <div aria-hidden="true" className="bg-card h-40 animate-pulse rounded-2xl sm:h-auto sm:aspect-4/5" />
}

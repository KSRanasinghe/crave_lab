import { showComingSoon } from "@/lib/coming-soon"
import { formatPrice, resizePhoto } from "@/lib/format"
import type { ComboOffer, ComboOfferItem } from "@/types/combo-offer"

// For example "2 × Egg Fried Rice (Large)".
function itemText(item: ComboOfferItem) {
    const count = item.quantity > 1 ? `${item.quantity} × ` : ""
    const size = item.portionType === "LARGE" ? " (Large)" : ""
    return `${count}${item.menuItemName}${size}`
}

export default function OfferCard({ offer }: { offer: ComboOffer }) {
    return (
        <article className="bg-card group overflow-hidden rounded-2xl md:w-1/2">
            <div className="grid aspect-4/3 place-items-center overflow-hidden">
                {offer.imageUrl ? (
                    // The name and the dishes are printed on the photo, so the alt text says them too.
                    <img
                        src={resizePhoto(offer.imageUrl, 900)}
                        alt={`${offer.name}: ${offer.items.map(itemText).join(", ")}`}
                        loading="lazy"
                        className="size-full object-cover transition-transform duration-500 group-hover:scale-103"
                    />
                ) : (
                    <p className="font-display px-6 text-center text-4xl uppercase">{offer.name}</p>
                )}
            </div>

            <div className="flex items-center justify-between gap-4 p-4 md:p-5">
                <p className="font-display text-primary text-3xl whitespace-nowrap">{formatPrice(offer.price)}</p>
                <button
                    type="button"
                    aria-label={`Add to cart: ${offer.name}`}
                    onClick={showComingSoon}
                    className="bg-primary text-primary-foreground hover:bg-primary/85 h-11 cursor-pointer rounded-full px-5 text-sm font-semibold transition-colors"
                >
                    Add to cart
                </button>
            </div>
        </article>
    )
}

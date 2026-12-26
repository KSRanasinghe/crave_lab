import { useState } from "react"
import { Plus } from "lucide-react"
import { showComingSoon } from "@/lib/coming-soon"
import { formatPrice, resizePhoto } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { MenuItem } from "@/types/menu-item"

const SIZE_NAMES = { NORMAL: "Normal", LARGE: "Large" }

// Phones: photo on the left. Larger screens: photo on top.
export default function DishCard({ item }: { item: MenuItem }) {
    // Starts with the default size from the back office.
    const [size, setSize] = useState(item.variants.find((variant) => variant.default) ?? item.variants[0])

    return (
        <article className="bg-card group flex overflow-hidden rounded-2xl sm:flex-col">
            <div className="w-[34%] shrink-0 overflow-hidden bg-white/5 sm:aspect-4/3 sm:w-full">
                {item.imageUrl && (
                    <img
                        src={resizePhoto(item.imageUrl, 700)}
                        alt=""
                        loading="lazy"
                        className="size-full object-cover transition-transform duration-500 group-hover:scale-103"
                    />
                )}
            </div>

            <div className="flex min-w-0 flex-1 flex-col p-4 md:p-5">
                <h2 className="font-display text-xl leading-tight uppercase sm:text-2xl">{item.name}</h2>
                <p className="text-muted-foreground mt-1.5 line-clamp-2 text-sm leading-relaxed sm:line-clamp-3">
                    {item.description}
                </p>

                {/* mt-auto pushes the sizes and the price to the bottom, so all cards in a row line up. */}
                <div className="mt-auto pt-4">
                    {item.variants.length > 1 && (
                        <div role="group" aria-label="Size" className="mb-3 inline-flex rounded-xl bg-black/50 p-1">
                            {item.variants.map((variant) => (
                                <button
                                    key={variant.uuid}
                                    type="button"
                                    aria-pressed={variant.uuid === size.uuid}
                                    onClick={() => setSize(variant)}
                                    className={cn(
                                        "h-9 cursor-pointer rounded-lg px-3.5 text-sm font-semibold transition-colors",
                                        variant.uuid === size.uuid
                                            ? "bg-white text-black"
                                            : "text-white/70 hover:text-white"
                                    )}
                                >
                                    {SIZE_NAMES[variant.portionType]}
                                </button>
                            ))}
                        </div>
                    )}

                    <div className="flex items-center justify-between gap-3">
                        <p className="font-display text-primary text-2xl whitespace-nowrap sm:text-3xl">
                            {formatPrice(size.price)}
                        </p>
                        <button
                            type="button"
                            aria-label={`Add to cart: ${item.name}, ${SIZE_NAMES[size.portionType]}`}
                            onClick={showComingSoon}
                            className="bg-primary text-primary-foreground hover:bg-primary/85 grid h-11 min-w-11 shrink-0 cursor-pointer place-items-center rounded-full text-sm font-semibold transition-colors sm:px-5"
                        >
                            <Plus className="size-5 sm:hidden" />
                            <span className="hidden sm:inline">Add to cart</span>
                        </button>
                    </div>
                </div>
            </div>
        </article>
    )
}

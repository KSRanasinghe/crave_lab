import { MapPin, Pencil, Star, Trash2 } from "lucide-react"
import type { Address } from "@/types/customer"

type Props = {
    address: Address
    disabled: boolean
    onMakePrimary: () => void
    onEdit: () => void
    onDelete: () => void
}

const buttonStyle =
    "grid size-10 cursor-pointer place-items-center rounded-full border transition-colors disabled:pointer-events-none disabled:opacity-40"

// One saved address with its three icon buttons.
export default function AddressCard({ address, disabled, onMakePrimary, onEdit, onDelete }: Props) {
    return (
        <li className="bg-background flex flex-col gap-4 rounded-xl border p-4 sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-1 items-start gap-3">
                <MapPin className="text-primary mt-0.5 size-5 shrink-0" />
                <address className="min-w-0 leading-relaxed wrap-anywhere not-italic">
                    <p className="font-semibold">
                        {address.addressLine1}
                        {address.primary && (
                            <span className="bg-primary/15 text-primary ml-2 inline-block rounded-full px-3 py-0.5 text-xs leading-5">
                                Primary
                            </span>
                        )}
                    </p>
                    {address.addressLine2 && <p className="text-white/80">{address.addressLine2}</p>}
                    <p className="text-white/80">{address.city}</p>
                </address>
            </div>

            {/* Only icons, so each button has a label for screen readers. */}
            <div className="flex justify-end gap-2">
                <button
                    type="button"
                    onClick={onMakePrimary}
                    disabled={disabled || address.primary}
                    aria-label="Make primary"
                    title="Make primary"
                    className={`${buttonStyle} text-primary hover:bg-primary/10`}
                >
                    <Star className={`size-4 ${address.primary ? "fill-current" : ""}`} />
                </button>
                <button
                    type="button"
                    onClick={onEdit}
                    disabled={disabled}
                    aria-label="Edit"
                    title="Edit"
                    className={`${buttonStyle} hover:bg-white/10`}
                >
                    <Pencil className="size-4" />
                </button>
                <button
                    type="button"
                    onClick={onDelete}
                    disabled={disabled}
                    aria-label="Delete"
                    title="Delete"
                    className={`${buttonStyle} text-destructive hover:bg-destructive/10`}
                >
                    <Trash2 className="size-4" />
                </button>
            </div>
        </li>
    )
}

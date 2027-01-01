import { MapPin, Pencil, Trash2 } from "lucide-react"
import type { Address } from "@/types/customer"

type Props = { address: Address; onEdit: () => void; onDelete: () => void }

const buttonStyle =
    "flex h-10 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border text-sm font-semibold transition-colors"

// One saved address with its two buttons.
export default function AddressCard({ address, onEdit, onDelete }: Props) {
    return (
        <li className="bg-background rounded-xl border p-4">
            <div className="flex items-start gap-3">
                <MapPin className="text-primary mt-0.5 size-5 shrink-0" />
                <address className="min-w-0 flex-1 leading-relaxed wrap-anywhere not-italic">
                    <p className="font-semibold">{address.addressLine1}</p>
                    {address.addressLine2 && <p className="text-white/80">{address.addressLine2}</p>}
                    <p className="text-white/80">{address.city}</p>
                </address>
                {address.primary && (
                    <span className="bg-primary/15 text-primary rounded-full px-3 py-1 text-xs font-semibold">Primary</span>
                )}
            </div>

            <div className="mt-4 flex gap-3">
                <button type="button" onClick={onEdit} className={`${buttonStyle} hover:bg-white/10`}>
                    <Pencil className="size-4" />
                    Edit
                </button>
                <button type="button" onClick={onDelete} className={`${buttonStyle} text-destructive hover:bg-destructive/10`}>
                    <Trash2 className="size-4" />
                    Delete
                </button>
            </div>
        </li>
    )
}

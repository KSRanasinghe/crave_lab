import { AlertDialog } from "radix-ui"
import type { Address } from "@/types/customer"

type Props = { address: Address | null; onClose: () => void; onConfirm: () => void }

const buttonStyle = "h-12 flex-1 cursor-pointer rounded-full px-5 font-semibold transition-colors max-sm:flex-none"

// Open while there is an address to ask about.
export default function DeleteAddressDialog({ address, onClose, onConfirm }: Props) {
    return (
        <AlertDialog.Root open={address !== null} onOpenChange={onClose}>
            <AlertDialog.Portal>
                <AlertDialog.Overlay className="data-open:animate-in data-open:fade-in-0 fixed inset-0 z-50 bg-black/70" />
                <AlertDialog.Content className="bg-card data-open:animate-in data-open:fade-in-0 fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-1/2 rounded-2xl border p-6 outline-none">
                    <AlertDialog.Title className="text-xl font-semibold">Delete this address?</AlertDialog.Title>
                    <AlertDialog.Description className="bg-background mt-5 rounded-xl p-4 leading-relaxed wrap-anywhere">
                        {address?.addressLine1}, {address?.city}
                    </AlertDialog.Description>

                    <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
                        <AlertDialog.Cancel className={`${buttonStyle} border hover:bg-white/10`}>Keep it</AlertDialog.Cancel>
                        <AlertDialog.Action
                            onClick={onConfirm}
                            className={`${buttonStyle} bg-destructive hover:bg-destructive/85 text-black`}
                        >
                            Delete
                        </AlertDialog.Action>
                    </div>
                </AlertDialog.Content>
            </AlertDialog.Portal>
        </AlertDialog.Root>
    )
}

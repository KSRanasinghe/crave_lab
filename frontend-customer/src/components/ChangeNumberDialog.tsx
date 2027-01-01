import { AlertDialog } from "radix-ui"

type Props = {
    open: boolean
    onOpenChange: (open: boolean) => void
    oldPhone: string
    newPhone: string
    onKeepOld: () => void
    onConfirm: () => void
}

const buttonStyle = "h-12 flex-1 cursor-pointer rounded-full px-5 font-semibold transition-colors"

// Asks before we send a code to a new number, in case it was changed by mistake.
export default function ChangeNumberDialog({ open, onOpenChange, oldPhone, newPhone, onKeepOld, onConfirm }: Props) {
    return (
        <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
            <AlertDialog.Portal>
                <AlertDialog.Overlay className="data-open:animate-in data-open:fade-in-0 fixed inset-0 z-50 bg-black/70" />
                <AlertDialog.Content className="bg-card data-open:animate-in data-open:fade-in-0 fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-1/2 rounded-2xl border p-6 outline-none">
                    <AlertDialog.Title className="text-xl font-semibold">Change your mobile number?</AlertDialog.Title>
                    <AlertDialog.Description className="mt-3 leading-relaxed text-white/80">
                        We'll send a 6-digit code to the new number.
                    </AlertDialog.Description>

                    <dl className="bg-background mt-5 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 rounded-xl p-4">
                        <dt className="text-white/70">Old</dt>
                        <dd>{oldPhone.replace("+94", "+94 ")}</dd>
                        <dt className="text-white/70">New</dt>
                        <dd className="text-primary font-semibold">{newPhone.replace("+94", "+94 ")}</dd>
                    </dl>

                    <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
                        <AlertDialog.Cancel onClick={onKeepOld} className={`${buttonStyle} border hover:bg-white/10 max-sm:flex-none`}>
                            Keep old number
                        </AlertDialog.Cancel>
                        <AlertDialog.Action
                            onClick={onConfirm}
                            className={`${buttonStyle} bg-primary text-primary-foreground hover:bg-primary/85 max-sm:flex-none`}
                        >
                            Send code
                        </AlertDialog.Action>
                    </div>
                </AlertDialog.Content>
            </AlertDialog.Portal>
        </AlertDialog.Root>
    )
}

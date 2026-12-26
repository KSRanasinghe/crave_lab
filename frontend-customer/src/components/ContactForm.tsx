import type { FormEvent } from "react"
import toast from "react-hot-toast"
import { Send } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

const inputStyle = "bg-background h-12 rounded-xl px-4 md:text-base"

export default function ContactForm() {
    // The browser checks the fields first, so this runs only when they are all correct.
    function handleSubmit(event: FormEvent) {
        event.preventDefault()
        // Nothing is sent yet. The backend part comes later.
        toast("We can't take messages here yet. Please call us for now.", { id: "contact" })
    }

    return (
        <form onSubmit={handleSubmit} className="bg-card flex flex-col gap-5 rounded-2xl p-5 md:p-8">
            <h2 className="font-display text-4xl uppercase md:text-5xl">
                Send a <span className="text-primary">message</span>
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="name">Your name</Label>
                    <Input id="name" name="name" autoComplete="name" required maxLength={100} className={inputStyle} />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="email">Your email</Label>
                    <Input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        maxLength={100}
                        className={inputStyle}
                    />
                </div>
            </div>

            {/* grow makes the message box fill the height that is left. */}
            <div className="flex grow flex-col gap-2">
                <Label htmlFor="message">Your message</Label>
                <Textarea
                    id="message"
                    name="message"
                    required
                    maxLength={1000}
                    className="bg-background min-h-40 grow rounded-xl px-4 py-3 md:text-base"
                />
            </div>

            <button
                type="submit"
                className="bg-primary text-primary-foreground hover:bg-primary/85 inline-flex h-13 cursor-pointer items-center justify-center gap-2 rounded-full px-7 font-semibold transition-colors sm:self-start"
            >
                Send message
                <Send className="size-4" />
            </button>
        </form>
    )
}

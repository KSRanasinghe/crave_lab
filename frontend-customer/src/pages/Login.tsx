import { useState } from "react"
import type { FormEvent } from "react"
import { REGEXP_ONLY_DIGITS } from "input-otp"
import toast from "react-hot-toast"
import { Link } from "react-router"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { PhoneCode } from "@/components/LineArt"
import PageHeader from "@/components/PageHeader"
import { Input } from "@/components/ui/input"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { Label } from "@/components/ui/label"
import { toLocalPhone } from "@/lib/phone"

const CODE_LENGTH = 6

const buttonStyle =
    "bg-primary text-primary-foreground hover:bg-primary/85 inline-flex h-13 w-full cursor-pointer items-center justify-center gap-2 rounded-full font-semibold transition-colors disabled:pointer-events-none disabled:opacity-40"

// Only for now. The backend part comes next.
function showPreviewNote(text: string) {
    toast(text, { id: "login" })
}

export default function Login() {
    const [phone, setPhone] = useState("")
    const [codeSent, setCodeSent] = useState(false)

    function handleSendCode() {
        setCodeSent(true)
        showPreviewNote("This is a preview. No code is sent yet.")
    }

    return (
        <>
            <PageHeader page="Login" title="Login or sign up" text="All you need is your mobile number." />

            <section className="px-4 py-10 md:px-10 md:py-16">
                <div className="bg-card mx-auto grid max-w-4xl items-center rounded-2xl md:grid-cols-2">
                    <PhoneCode className="text-primary mx-auto hidden size-56 md:block lg:size-64" />

                    {/* A fixed height, so the card doesn't jump between the two steps. */}
                    <div className="flex min-h-92 flex-col justify-center p-5 md:min-h-108 md:border-l md:p-10">
                        {codeSent ? (
                            <CodeStep phone={phone} onBack={() => setCodeSent(false)} />
                        ) : (
                            <PhoneStep phone={phone} onChange={setPhone} onSend={handleSendCode} />
                        )}
                    </div>
                </div>
            </section>
        </>
    )
}

type PhoneStepProps = { phone: string; onChange: (phone: string) => void; onSend: () => void }

function PhoneStep({ phone, onChange, onSend }: PhoneStepProps) {
    function handleSubmit(event: FormEvent) {
        event.preventDefault()
        onSend()
    }

    return (
        <form onSubmit={handleSubmit}>
            <h2 className="text-xl font-semibold md:text-2xl">Enter your mobile number</h2>
            <p className="mt-2 text-white/80">We'll send you a 6-digit code. New here? This makes your account too.</p>

            <Label htmlFor="phone" className="mt-6">
                Mobile number
            </Label>
            <div className="relative mt-2">
                <span className="text-muted-foreground absolute inset-y-0 left-4 grid place-items-center">+94</span>
                {/* The same rule as the backend: a Sri Lankan mobile number. */}
                <Input
                    id="phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    placeholder="771234567"
                    required
                    pattern="7[01245678](?!(\d)\1{6})\d{7}"
                    title="Use a mobile number like 771234567"
                    value={phone}
                    onChange={(event) => onChange(toLocalPhone(event.target.value))}
                    className="bg-background h-12 rounded-xl pr-4 pl-14 md:text-base"
                />
            </div>

            <button type="submit" className={`${buttonStyle} mt-5`}>
                Send code
                <ArrowRight className="size-5" />
            </button>

            <p className="text-muted-foreground mt-4 text-center text-sm text-balance">
                By continuing, you agree to our{" "}
                <Link to="/terms" className="text-foreground underline underline-offset-4 hover:no-underline">
                    Terms & Conditions
                </Link>
                .
            </p>
        </form>
    )
}

function CodeStep({ phone, onBack }: { phone: string; onBack: () => void }) {
    const [code, setCode] = useState("")

    function handleSubmit(event: FormEvent) {
        event.preventDefault()
        showPreviewNote("This is a preview. Login doesn't work yet.")
    }

    return (
        <form onSubmit={handleSubmit}>
            <h2 className="text-xl font-semibold md:text-2xl">Enter the code</h2>
            <p className="mt-2 text-white/80">
                We sent it to <span className="font-semibold whitespace-nowrap text-white">+94 {phone}</span>
            </p>

            <InputOTP
                maxLength={CODE_LENGTH}
                pattern={REGEXP_ONLY_DIGITS}
                value={code}
                onChange={setCode}
                autoFocus
                aria-label="6-digit code"
                containerClassName="mt-6"
            >
                <InputOTPGroup className="w-full gap-2">
                    {Array.from({ length: CODE_LENGTH }, (_, index) => (
                        <InputOTPSlot
                            key={index}
                            index={index}
                            className="bg-background h-13 min-w-0 flex-1 rounded-xl border text-xl font-semibold first:rounded-l-xl last:rounded-r-xl md:h-14"
                        />
                    ))}
                </InputOTPGroup>
            </InputOTP>

            <button type="submit" disabled={code.length < CODE_LENGTH} className={`${buttonStyle} mt-6`}>
                Continue
                <ArrowRight className="size-5" />
            </button>

            <div className="mt-4 flex justify-between gap-4 text-sm font-medium">
                <button
                    type="button"
                    onClick={onBack}
                    className="hover:text-primary flex cursor-pointer items-center gap-1.5 py-2 transition-colors"
                >
                    <ArrowLeft className="size-4" />
                    Change number
                </button>
                <button
                    type="button"
                    onClick={() => showPreviewNote("This is a preview. No code is sent yet.")}
                    className="text-primary cursor-pointer py-2 hover:underline"
                >
                    Send again
                </button>
            </div>
        </form>
    )
}

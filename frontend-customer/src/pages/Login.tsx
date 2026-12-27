import { useState } from "react"
import type { FormEvent } from "react"
import toast from "react-hot-toast"
import { Link, useNavigate } from "react-router"
import { ArrowRight } from "lucide-react"
import CodeStep from "@/components/CodeStep"
import { PhoneCode } from "@/components/LineArt"
import PageHeader from "@/components/PageHeader"
import PhoneInput from "@/components/PhoneInput"
import { Label } from "@/components/ui/label"
import { useSendCode } from "@/hooks/use-send-code"
import { api } from "@/lib/api"
import { saveLogin } from "@/lib/auth-storage"
import type { CustomerLogin } from "@/types/customer"

const buttonStyle =
    "bg-primary text-primary-foreground hover:bg-primary/85 inline-flex h-13 w-full cursor-pointer items-center justify-center gap-2 rounded-full font-semibold transition-colors disabled:pointer-events-none disabled:opacity-40"

export default function Login() {
    const [phone, setPhone] = useState("")
    const [codeSent, setCodeSent] = useState(false)
    const { sendCode, isSending, secondsLeft, startWait } = useSendCode()
    const navigate = useNavigate()

    async function handleSend() {
        if (await sendCode(phone)) setCodeSent(true)
    }

    async function login(code: string) {
        const { data } = await api.post<CustomerLogin>("/api/auth/verify-otp", { phone: `+94${phone}`, code })
        saveLogin(data)
        toast.success("You're logged in.", { id: "account" })
        // "replace" stops the Back button from opening this step again.
        navigate("/menu", { replace: true })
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
                            <CodeStep
                                phone={phone}
                                isSending={isSending}
                                secondsLeft={secondsLeft}
                                onWait={startWait}
                                onSendAgain={handleSend}
                                onBack={() => setCodeSent(false)}
                                onCode={login}
                            />
                        ) : (
                            <PhoneStep phone={phone} isSending={isSending} onChange={setPhone} onSend={handleSend} />
                        )}
                    </div>
                </div>
            </section>
        </>
    )
}

type PhoneStepProps = {
    phone: string
    isSending: boolean
    onChange: (phone: string) => void
    onSend: () => void
}

function PhoneStep({ phone, isSending, onChange, onSend }: PhoneStepProps) {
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
            <div className="mt-2">
                <PhoneInput value={phone} readOnly={isSending} onChange={onChange} />
            </div>

            <button type="submit" disabled={isSending} className={`${buttonStyle} mt-5`}>
                {isSending ? "Sending..." : "Send code"}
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

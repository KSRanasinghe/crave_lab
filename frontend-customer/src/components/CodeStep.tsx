import { useState } from "react"
import type { FormEvent } from "react"
import { REGEXP_ONLY_DIGITS } from "input-otp"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { errorMessage, waitSeconds } from "@/lib/api"

const CODE_LENGTH = 6

const buttonStyle =
    "bg-primary text-primary-foreground hover:bg-primary/85 inline-flex h-13 w-full cursor-pointer items-center justify-center gap-2 rounded-full font-semibold transition-colors disabled:pointer-events-none disabled:opacity-40"

// 75 becomes "1:15".
function formatTime(seconds: number) {
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`
}

type CodeStepProps = {
    phone: string
    isSending: boolean
    secondsLeft: number
    onWait: (seconds: number) => void
    onSendAgain: () => void
    onBack: () => void
    // Checks the code. An error it throws is shown under the boxes.
    onCode: (code: string) => Promise<void>
}

// Used by the Login page and when a customer changes their number.
export default function CodeStep({
    phone,
    isSending,
    secondsLeft,
    onWait,
    onSendAgain,
    onBack,
    onCode,
}: CodeStepProps) {
    const [code, setCode] = useState("")
    const [problem, setProblem] = useState("")
    const [isChecking, setIsChecking] = useState(false)

    async function handleSubmit(event: FormEvent) {
        event.preventDefault()
        setIsChecking(true)
        setProblem("")
        try {
            await onCode(code)
        } catch (error) {
            setCode("")
            setIsChecking(false)
            setProblem(errorMessage(error))
            // Too many wrong codes also stops "Send again".
            if (waitSeconds(error) > 0) onWait(waitSeconds(error))
        }
    }

    function handleSendAgain() {
        setCode("")
        setProblem("")
        onSendAgain()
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
                aria-describedby="code-problem"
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

            {/* Always here, so the button below doesn't jump. */}
            <p id="code-problem" role="alert" className="text-destructive mt-2 mb-3 min-h-5 text-sm font-medium">
                {problem}
            </p>

            <button type="submit" disabled={isChecking || code.length < CODE_LENGTH} className={buttonStyle}>
                {isChecking ? "Checking..." : "Continue"}
                <ArrowRight className="size-5" />
            </button>

            <div className="mt-4 flex justify-between gap-4 text-sm font-medium">
                <button
                    type="button"
                    disabled={isChecking}
                    onClick={onBack}
                    className="hover:text-primary flex cursor-pointer items-center gap-1.5 py-2 transition-colors disabled:pointer-events-none disabled:opacity-40"
                >
                    <ArrowLeft className="size-4" />
                    Change number
                </button>
                <button
                    type="button"
                    disabled={isSending || isChecking || secondsLeft > 0}
                    onClick={handleSendAgain}
                    className="text-primary disabled:text-muted-foreground cursor-pointer py-2 tabular-nums hover:underline disabled:pointer-events-none"
                >
                    {isSending ? "Sending..." : secondsLeft > 0 ? `Send again in ${formatTime(secondsLeft)}` : "Send again"}
                </button>
            </div>
        </form>
    )
}

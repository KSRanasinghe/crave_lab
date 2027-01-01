import { useState } from "react"
import toast from "react-hot-toast"
import { useCountdown } from "@/hooks/use-countdown"
import { api, errorMessage, waitSeconds } from "@/lib/api"

// Sends a 6-digit code to a phone and keeps the wait before the next one.
export function useSendCode() {
    const [sentTo, setSentTo] = useState("")
    const [isSending, setIsSending] = useState(false)
    const { secondsLeft, start } = useCountdown()

    // True means the customer has a code to type in.
    async function sendCode(phone: string) {
        // Same number again during the wait: they already have a code.
        if (phone === sentTo && secondsLeft > 0) return true

        setIsSending(true)
        try {
            const { data } = await api.post<{ resendAfterSeconds: number }>("/api/auth/send-otp", {
                phone: `+94${phone}`,
            })
            start(data.resendAfterSeconds)
            setSentTo(phone)
            toast.success("We sent you a code.", { id: "account" })
            return true
        } catch (error) {
            if (phone === sentTo) start(waitSeconds(error))
            toast.error(errorMessage(error), { id: "account" })
            return false
        } finally {
            setIsSending(false)
        }
    }

    return { sendCode, isSending, secondsLeft, startWait: start }
}

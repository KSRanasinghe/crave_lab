import { useEffect, useState } from "react"

// Counts down to 0. It uses the clock, so it stays right even if the tab sleeps.
export function useCountdown() {
    const [endsAt, setEndsAt] = useState(0)
    const [secondsLeft, setSecondsLeft] = useState(0)

    useEffect(() => {
        const timer = setInterval(() => {
            const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000))
            setSecondsLeft(left)
            if (left === 0) clearInterval(timer)
        }, 500)
        return () => clearInterval(timer)
    }, [endsAt])

    function start(seconds: number) {
        setEndsAt(Date.now() + seconds * 1000)
        setSecondsLeft(seconds)
    }

    return { secondsLeft, start }
}

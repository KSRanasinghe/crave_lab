import { useEffect, useRef, useState } from "react"

// "seen" turns true once, when the visitor scrolls to the element that gets the ref.
export function useSeen<T extends Element>(options?: IntersectionObserverInit) {
    const ref = useRef<T>(null)
    const [seen, setSeen] = useState(false)
    const { threshold, rootMargin } = options ?? {}

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setSeen(true)
                    observer.disconnect()
                }
            },
            { threshold, rootMargin }
        )
        if (ref.current) observer.observe(ref.current)
        return () => observer.disconnect()
    }, [threshold, rootMargin])

    return [ref, seen] as const
}

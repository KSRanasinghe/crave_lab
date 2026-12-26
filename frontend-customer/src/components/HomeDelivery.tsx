import { Link } from "react-router"
import { ArrowRight } from "lucide-react"
import Scooter from "@/components/Scooter"
import { useSeen } from "@/hooks/use-seen"
import { cn } from "@/lib/utils"

export default function HomeDelivery() {
    // Turns true when 40% of the section is on the screen.
    const [section, seen] = useSeen<HTMLElement>({ threshold: 0.4 })

    return (
        <section
            ref={section}
            className="bg-card grid items-center gap-10 overflow-hidden px-4 py-14 md:grid-cols-2 md:px-10 md:py-24 xl:px-16"
        >
            {/* The scooter waits off the left side, then rides in once. */}
            <Scooter
                className={cn(
                    "w-full max-w-md justify-self-center transition-transform duration-1000 ease-out motion-reduce:transition-none",
                    !seen && "-translate-x-[150%]"
                )}
            />

            <div>
                <h2 className="font-display text-[clamp(2.75rem,5.6vw,5.5rem)] leading-[1.06] whitespace-nowrap uppercase">
                    From our wok
                    <br />
                    <span className="text-primary">to your door.</span>
                </h2>
                <p className="mt-5 max-w-md text-lg leading-relaxed text-white/80">
                    Stay on the sofa, we'll do the riding. Close by already? Order ahead and pick it up from us.
                </p>
                <Link
                    to="/menu"
                    className="bg-primary text-primary-foreground hover:bg-primary/85 mt-8 inline-flex h-13 items-center gap-2 rounded-full px-7 font-semibold transition-colors"
                >
                    Get it delivered
                    <ArrowRight className="size-5" />
                </Link>
            </div>
        </section>
    )
}

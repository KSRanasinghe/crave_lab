import { useEffect, useState } from "react"
import { Link } from "react-router"
import { ArrowRight, Pause, Play } from "lucide-react"
import { cn } from "@/lib/utils"
import mixedFriedRice from "@/assets/hero/mixed-fried-rice.webp"
import chickenCheeseKottu from "@/assets/hero/chicken-cheese-kottu.webp"
import seafoodNoodles from "@/assets/hero/seafood-noodles.webp"
import nasiGoreng from "@/assets/hero/nasi-goreng.webp"

// Saved in the project, so the first photo never waits for the backend.
const SLIDES = [
    { image: mixedFriedRice, alt: "A plate of mixed fried rice", quality: "Freshly Cooked" },
    { image: chickenCheeseKottu, alt: "A plate of chicken and cheese kottu", quality: "Big on Flavour" },
    { image: seafoodNoodles, alt: "A plate of seafood noodles", quality: "Quality Ingredients" },
    { image: nasiGoreng, alt: "A plate of nasi goreng with a fried egg", quality: "Served Hot" },
]

const SLIDE_TIME = 5000

export default function HeroSlider() {
    const [current, setCurrent] = useState(0)
    // Starts paused for people who turned off animations on their device.
    const [playing, setPlaying] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches)

    // Waits 5 seconds, then moves to the next slide.
    useEffect(() => {
        if (!playing) return
        const timer = setTimeout(() => setCurrent((current + 1) % SLIDES.length), SLIDE_TIME)
        return () => clearTimeout(timer)
    }, [current, playing])

    return (
        // The negative margin pulls the photo up behind the header.
        <section className="relative -mt-20 overflow-hidden md:-mt-38 md:flex md:min-h-[min(100svh,60rem,70vw)] md:items-center">
            <div className="relative aspect-square w-full mask-b-from-70% md:absolute md:inset-0 md:aspect-auto md:mask-b-from-85%">
                {SLIDES.map((slide, index) => (
                    <img
                        key={slide.image}
                        src={slide.image}
                        alt={slide.alt}
                        aria-hidden={index !== current}
                        width={1344}
                        height={756}
                        fetchPriority={index === 0 ? "high" : "low"}
                        className={cn(
                            "absolute inset-0 size-full object-cover object-right transition duration-1000 motion-reduce:transition-none",
                            index === current ? "scale-100 opacity-100" : "scale-105 opacity-0"
                        )}
                    />
                ))}
                {/* Keeps the text easy to read on tablets, where it sits on the plate. */}
                <div className="absolute inset-y-0 left-0 hidden w-2/3 bg-linear-to-r from-black/90 to-transparent md:block lg:hidden" />
            </div>

            <div className="relative -mt-10 px-4 pb-14 md:mt-0 md:px-10 md:pt-44 md:pb-16 xl:px-16">
                <h1 className="font-display text-[clamp(3.25rem,min(8vw,13svh),8.5rem)] leading-[1.02] uppercase">
                    Good food,
                    <br />
                    down to
                    <br />
                    <span className="text-primary">a science.</span>
                </h1>
                <p className="mt-5 max-w-sm text-base text-white/80 md:max-w-72 md:text-lg xl:max-w-sm">
                    One part fire, two parts spice,
                    <br />
                    zero parts boring.
                </p>
                <Link
                    to="/menu"
                    className="bg-primary text-primary-foreground hover:bg-primary/85 mt-7 inline-flex h-13 items-center gap-2 rounded-full px-7 font-semibold transition-colors"
                >
                    Order now
                    <ArrowRight className="size-5" />
                </Link>
            </div>

            {/* Slide buttons, only on laptops and bigger screens. */}
            <div className="absolute right-16 bottom-8 hidden w-[48%] items-end gap-3 xl:flex">
                {SLIDES.map((slide, index) => (
                    <button
                        key={slide.image}
                        type="button"
                        aria-label={`Show slide ${index + 1}: ${slide.quality}`}
                        aria-current={index === current}
                        onClick={() => setCurrent(index)}
                        className="group flex-1 cursor-pointer py-3 text-left"
                    >
                        <span
                            className={cn(
                                "mb-3 block text-sm font-medium whitespace-nowrap transition-colors",
                                index === current ? "text-white" : "text-white/60 group-hover:text-white"
                            )}
                        >
                            {slide.quality}
                        </span>
                        <span className="block h-1 overflow-hidden rounded-full bg-white/20">
                            {index === current && (
                                <span
                                    className={cn("bg-primary block size-full origin-left", playing && "animate-fill")}
                                    style={{ animationDuration: `${SLIDE_TIME}ms` }}
                                />
                            )}
                        </span>
                    </button>
                ))}
                <button
                    type="button"
                    aria-label={playing ? "Pause slides" : "Play slides"}
                    onClick={() => setPlaying(!playing)}
                    className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
                >
                    {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
                </button>
            </div>
        </section>
    )
}

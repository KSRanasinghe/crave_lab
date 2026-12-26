import { Link } from "react-router"
import { ArrowRight } from "lucide-react"
import { BellPepper, Chilli, CurryLeaves, Tomato } from "@/components/LineArt"

// A short taste of Crave Lab for the home page. The full story is on the About Us page.
export default function HomeIntro() {
    return (
        <section className="relative overflow-hidden px-4 py-44 text-center md:px-10 md:py-40">
            {/* Drawings placed freely around the text. Phones show only the first four. */}
            <BellPepper className="text-primary absolute top-8 left-4 size-28 -rotate-12 md:top-[12%] md:left-[5%] md:size-40 xl:size-52" />
            <CurryLeaves className="absolute top-6 right-2 size-28 rotate-12 opacity-45 md:top-[6%] md:right-[7%] md:size-40 xl:size-52" />
            <Chilli className="text-primary absolute bottom-10 left-6 size-26 rotate-6 md:bottom-[7%] md:left-[17%] md:size-36 xl:size-44" />
            <Tomato className="absolute right-4 bottom-8 size-26 rotate-12 opacity-45 md:right-[4%] md:bottom-[12%] md:size-36 xl:size-44" />
            <CurryLeaves className="absolute bottom-[20%] -left-6 hidden size-36 rotate-45 opacity-45 lg:block xl:size-44" />
            <Tomato className="absolute top-[7%] left-[27%] hidden size-20 -rotate-12 opacity-45 lg:block" />
            <Chilli className="text-primary absolute top-[34%] right-[2%] hidden size-28 -rotate-100 lg:block" />
            <BellPepper className="text-primary absolute right-[24%] bottom-[5%] hidden size-24 rotate-20 lg:block" />

            <div className="relative mx-auto max-w-3xl">
                <h2 className="font-display text-[clamp(2.75rem,6.4vw,6.5rem)] leading-[1.06] uppercase">
                    We did the
                    <br />
                    experiments.
                    <br />
                    <span className="text-primary">You just eat.</span>
                </h2>
                <p className="mx-auto mt-6 max-w-lg text-lg leading-relaxed text-white/80">
                    Fresh vegetables, real spice and a very hot wok. That's the whole secret at Crave Lab.
                </p>
                <Link
                    to="/menu"
                    className="mt-9 inline-flex h-13 items-center gap-2 rounded-full bg-white px-7 font-semibold text-black transition-colors hover:bg-white/85"
                >
                    Order now
                    <ArrowRight className="size-5" />
                </Link>
            </div>
        </section>
    )
}

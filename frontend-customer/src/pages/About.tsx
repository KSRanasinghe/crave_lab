import ChefTeam from "@/components/ChefTeam"
import PageHeader from "@/components/PageHeader"

export default function About() {
    return (
        <>
            <PageHeader page="About Us" title="About us" text="Who we are, and why a restaurant calls itself a lab." />

            <section className="grid items-center gap-8 px-4 py-12 md:px-10 md:py-20 lg:grid-cols-2 lg:gap-14 xl:px-16">
                <ChefTeam className="w-full" />

                <div>
                    <h2 className="font-display text-[clamp(2.75rem,5.6vw,5.5rem)] leading-[1.06] uppercase">
                        Why a <span className="text-primary">lab?</span>
                    </h2>
                    <div className="mt-5 max-w-xl space-y-4 text-lg leading-relaxed text-white/80">
                        <p>
                            Because we test everything. We cook a dish, taste it, change one thing and cook it again. A little
                            more spice. A hotter wok. A few seconds less on the vegetables.
                        </p>
                        <p>
                            A dish goes on the menu only when there is nothing left to change. That's how our fried rice,
                            noodles and kottu got there.
                        </p>
                    </div>
                </div>
            </section>
        </>
    )
}

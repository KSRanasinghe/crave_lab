import { Link } from "react-router"
import PageHeader from "@/components/PageHeader"
import { CONTACT, PHONE_LINK } from "@/lib/contact"

// To change a rule, change its text here.
const TERMS = [
    {
        title: "Ordering",
        points: [
            "You can look at our menu and offers without an account.",
            "To order online, you sign in with your mobile number and a 6-digit code that we send to it. There is no password.",
            "We make every dish as it is on the menu, so we can't take special requests online.",
        ],
    },
    {
        title: "Prices and payment",
        points: [
            "All prices are in Sri Lankan rupees. A combo offer has one fixed price for everything in it.",
            "You pay for an online order when you place it. Stripe handles the payment, and we never see or keep your card number.",
            "At our counter, you can pay by cash or card.",
        ],
    },
    {
        title: "Delivery and pickup",
        points: [
            "The delivery fee is the same for every delivery order. You see it before you pay.",
            "A delivery order must reach a minimum value. A pickup order has no minimum.",
            "Please give us the correct address and phone number, so that we can find you.",
            "For pickup, collect your order at our counter when it is ready.",
        ],
    },
    {
        title: "Changes and cancelling",
        points: [
            "You can't change or cancel an order on the website after you pay.",
            "If something is wrong with your order, call us as soon as you can.",
        ],
    },
    {
        title: "Allergies",
        points: ["If you have a food allergy, please call us before you order."],
    },
    {
        title: "Your details",
        points: [
            "We keep your name, mobile number and delivery address, so that we can handle your orders.",
            "Your email is optional. We use it to send receipts and order updates.",
        ],
    },
    {
        title: "Updates to these terms",
        points: ["We may change these terms. The newest version is always on this page."],
    },
]

export default function Terms() {
    return (
        <>
            <PageHeader
                page="Terms & Conditions"
                title="Terms & conditions"
                text="The rules for ordering from us, in plain words."
            />

            <section className="px-4 py-10 md:px-10 md:py-16">
                <div className="bg-card mx-auto max-w-3xl rounded-2xl px-5 py-2 md:px-10 md:py-4">
                    <ol className="divide-y">
                        {TERMS.map(({ title, points }, index) => (
                            <li key={title} className="py-6 md:py-8">
                                <h2 className="flex gap-2 text-lg font-semibold md:text-xl">
                                    <span className="text-primary">{index + 1}.</span>
                                    {title}
                                </h2>
                                <ul className="mt-3 space-y-2 leading-relaxed text-pretty text-white/80">
                                    {points.map((point) => (
                                        <li key={point}>{point}</li>
                                    ))}
                                </ul>
                            </li>
                        ))}
                    </ol>

                    <div className="border-t py-6 md:py-8">
                        <p className="leading-relaxed">
                            Any questions? Call us on{" "}
                            <a href={PHONE_LINK} className="text-primary font-semibold whitespace-nowrap hover:underline">
                                {CONTACT.phone}
                            </a>{" "}
                            or go to our{" "}
                            <Link to="/contact" className="text-primary font-semibold hover:underline">
                                Contact page
                            </Link>
                            .
                        </p>
                        <p className="text-muted-foreground mt-2 text-sm">Last updated: 26 December 2026</p>
                    </div>
                </div>
            </section>
        </>
    )
}

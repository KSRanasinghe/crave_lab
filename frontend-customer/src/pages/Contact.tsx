import { ArrowUpRight, Clock, Mail, MapPin, Phone, type LucideIcon } from "lucide-react"
import ContactForm from "@/components/ContactForm"
import PageHeader from "@/components/PageHeader"
import PlaceMap from "@/components/PlaceMap"
import { CONTACT, EMAIL_LINK, PHONE_LINK } from "@/lib/contact"
import { cn } from "@/lib/utils"

export default function Contact() {
    return (
        <>
            <PageHeader page="Contact" title="Contact us" text="A question, an idea or a big order? Talk to us." />

            <section className="grid gap-10 px-4 py-10 md:px-10 md:py-16 lg:grid-cols-2 lg:gap-14 xl:px-16">
                <ContactForm />

                <div>
                    <PlaceMap className="h-64 rounded-2xl md:h-80" />
                    <div className="mt-3 divide-y">
                        <DetailLine icon={MapPin} label="Address" text={CONTACT.address} />
                        <DetailLine icon={Mail} label="Email" text={CONTACT.email} href={EMAIL_LINK} />
                        <DetailLine icon={Clock} label="Open daily" text={CONTACT.hours} />
                        <DetailLine icon={Phone} label="Phone" text={CONTACT.phone} href={PHONE_LINK} />
                    </div>
                </div>
            </section>
        </>
    )
}

type DetailLineProps = { icon: LucideIcon; label: string; text: string; href?: string }

// One line of the list. With an href it becomes a link with an arrow.
function DetailLine({ icon: Icon, label, text, href }: DetailLineProps) {
    const Box = href ? "a" : "div"

    return (
        <Box href={href} className={cn("flex items-center gap-4 py-4", href && "group hover:text-primary transition-colors")}>
            <Icon className="text-primary size-6 shrink-0" />
            <span className="min-w-0 grow">
                <span className="text-muted-foreground block text-sm">{label}</span>
                <span className="block text-lg font-semibold wrap-break-word md:text-xl">{text}</span>
            </span>
            {href && (
                <ArrowUpRight className="size-6 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            )}
        </Box>
    )
}

import { Link } from "react-router"
import { ArrowRight } from "lucide-react"
import { EmptyPlate } from "@/components/LineArt"
import PageHeader from "@/components/PageHeader"
import { formatPrice } from "@/lib/format"

export default function Cart() {
    // Always empty for now. The real numbers come when "Add to cart" works.
    const itemCount = 0
    const total = 0

    return (
        <>
            <PageHeader page="Cart" title="Your cart" text="Check your dishes, then place your order." />

            <section className="grid items-start gap-5 px-4 py-10 md:px-10 md:py-16 lg:grid-cols-[1fr_22rem] xl:grid-cols-[1fr_26rem] xl:px-16">
                <EmptyCart />
                <OrderSummary itemCount={itemCount} total={total} />
            </section>
        </>
    )
}

function EmptyCart() {
    return (
        <div className="bg-card flex flex-col items-center rounded-2xl px-6 py-12 text-center md:py-16">
            <EmptyPlate className="text-primary size-32 md:size-40" />
            <h2 className="mt-6 text-xl font-semibold md:text-2xl">Your cart is empty</h2>
            <p className="mt-2 text-white/80">Pick something tasty from our menu, and it will show up here.</p>
            <Link
                to="/menu"
                className="mt-7 inline-flex h-13 items-center gap-2 rounded-full bg-white px-7 font-semibold text-black transition-colors hover:bg-white/85"
            >
                See the menu
                <ArrowRight className="size-5" />
            </Link>
        </div>
    )
}

function OrderSummary({ itemCount, total }: { itemCount: number; total: number }) {
    return (
        <div className="bg-card rounded-2xl p-5 md:p-7">
            <h2 className="text-xl font-semibold">Order summary</h2>

            <dl className="mt-5 space-y-3">
                <div className="flex justify-between text-white/80">
                    <dt>Items</dt>
                    <dd>{itemCount}</dd>
                </div>
                <div className="flex items-center justify-between border-t pt-4">
                    <dt className="font-semibold">Total</dt>
                    <dd className="font-display text-primary text-3xl">{formatPrice(total)}</dd>
                </div>
            </dl>

            <button
                type="button"
                disabled={itemCount === 0}
                className="bg-primary text-primary-foreground hover:bg-primary/85 mt-6 h-13 w-full cursor-pointer rounded-full font-semibold transition-colors disabled:pointer-events-none disabled:opacity-40"
            >
                Go to checkout
            </button>
            <p className="text-muted-foreground mt-4 text-center text-sm">
                You choose delivery or pickup at checkout.
            </p>
        </div>
    )
}

import { useEffect, useState } from "react"
import { isAxiosError } from "axios"
import toast from "react-hot-toast"
import { Link } from "react-router"
import { ChevronRight } from "lucide-react"
import { api } from "@/lib/api"
import { useAuth } from "@/context/auth-context"
import { useOrderUpdates } from "@/hooks/use-order-updates"
import type { OrderPage } from "@/types/order"
import type { RevenueReport } from "@/types/revenue"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

type Snapshot = { revenue: number; paidOrders: number; todayOrders: number; inProgress: number }

function errorMessage(err: unknown, fallback: string) {
    return (isAxiosError(err) ? err.response?.data?.message : null) ?? fallback
}

function greeting(hour: number) {
    if (hour < 12) return "Good morning"
    if (hour < 18) return "Good afternoon"
    return "Good evening"
}

async function loadSnapshot(): Promise<Snapshot> {
    // Only the order totals are needed, so ask for the smallest page.
    const [report, today, inProgress] = await Promise.all([
        api.get<RevenueReport>("/api/backoffice/reports/revenue", { params: { period: "DAILY" } }),
        api.get<OrderPage>("/api/backoffice/orders", { params: { todayOnly: true, size: 1 } }),
        api.get<OrderPage>("/api/backoffice/orders", { params: { status: ["PENDING", "PREPARING"], size: 1 } }),
    ])
    // The daily report always ends at today.
    const todayPoint = report.data.points.at(-1)
    return {
        revenue: todayPoint?.revenue ?? 0,
        paidOrders: todayPoint?.orders ?? 0,
        todayOrders: today.data.totalElements,
        inProgress: inProgress.data.totalElements,
    }
}

// Super Admin's look at today (#58).
export default function SuperAdminDashboard() {
    const { auth } = useAuth()
    const [snapshot, setSnapshot] = useState<Snapshot | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [refreshKey, setRefreshKey] = useState(0)
    const now = new Date()

    // Load the numbers again whenever an order changes.
    useOrderUpdates(() => setRefreshKey((k) => k + 1))

    useEffect(() => {
        // Ignore a slow answer for an older request.
        let ignore = false
        loadSnapshot()
            .then((data) => {
                if (!ignore) setSnapshot(data)
            })
            .catch((err) => {
                // A fixed id keeps repeated failures to one message.
                if (!ignore) toast.error(errorMessage(err, "Failed to load today's numbers."), { id: "dashboard" })
            })
            .finally(() => {
                if (!ignore) setIsLoading(false)
            })
        return () => {
            ignore = true
        }
    }, [refreshKey])

    const cards = [
        {
            label: "Today's revenue",
            value: snapshot && `Rs ${snapshot.revenue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            hint: snapshot && `From ${snapshot.paidOrders} paid ${snapshot.paidOrders === 1 ? "order" : "orders"}`,
            to: "/revenue",
        },
        {
            label: "Today's orders",
            value: snapshot?.todayOrders,
            hint: "All orders placed today",
            to: "/orders",
        },
        {
            label: "Orders in progress",
            value: snapshot?.inProgress,
            hint: "Pending or preparing now",
            to: "/orders",
        },
    ]

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-semibold">
                    {greeting(now.getHours())}, {auth?.username}
                </h1>
                <p className="text-muted-foreground mt-1">
                    {now.toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
                </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
                {cards.map((card) => (
                    <Link key={card.label} to={card.to} className="focus-visible:ring-ring rounded-xl outline-none focus-visible:ring-2">
                        <Card className="hover:bg-muted/50 h-full transition-colors">
                            <CardContent className="space-y-1">
                                <div className="text-muted-foreground flex items-center justify-between">
                                    <p>{card.label}</p>
                                    <ChevronRight className="size-4" />
                                </div>
                                {isLoading ? (
                                    <Skeleton className="h-9 w-32" />
                                ) : (
                                    <p className="text-3xl font-semibold">{card.value ?? "-"}</p>
                                )}
                                <p className="text-muted-foreground text-xs">{card.hint ?? "\u00a0"}</p>
                            </CardContent>
                        </Card>
                    </Link>
                ))}
            </div>
        </div>
    )
}

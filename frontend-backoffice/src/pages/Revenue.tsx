import { useEffect, useState } from "react"
import { isAxiosError } from "axios"
import toast from "react-hot-toast"
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight } from "lucide-react"
import { api } from "@/lib/api"
import type { ReportPeriod, RevenueReport } from "@/types/revenue"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]

type Month = { year: number; month: number } // month is 1-12

function errorMessage(err: unknown, fallback: string) {
    return (isAxiosError(err) ? err.response?.data?.message : null) ?? fallback
}

function formatMoney(amount: number) {
    return `Rs ${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

// The current month in Sri Lanka, same as the backend uses.
function currentMonth(): Month {
    const [year, month] = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" }).split("-").map(Number)
    return { year, month }
}

// Moves one month for Daily, one year for Monthly.
function move(period: ReportPeriod, { year, month }: Month, step: 1 | -1): Month {
    if (period === "MONTHLY") return { year: year + step, month }
    if (month + step === 0) return { year: year - 1, month: 12 }
    if (month + step === 13) return { year: year + 1, month: 1 }
    return { year, month: month + step }
}

function rangeLabel(period: ReportPeriod, { year, month }: Month) {
    return period === "DAILY" ? `${MONTH_NAMES[month - 1]} ${year}` : String(year)
}

export default function Revenue() {
    const [period, setPeriod] = useState<ReportPeriod>("DAILY")
    const [shown, setShown] = useState<Month>(currentMonth)
    const [result, setResult] = useState<{ key: string; report: RevenueReport | null } | null>(null)

    // The backend only needs any one day inside the month or year.
    const date = `${shown.year}-${String(period === "DAILY" ? shown.month : 1).padStart(2, "0")}-01`
    const key = `${period} ${date}`

    useEffect(() => {
        // Ignore a slow answer for a period that's no longer on screen.
        let ignore = false
        api.get<RevenueReport>("/api/backoffice/reports/revenue", { params: { period, date } })
            .then((res) => {
                if (!ignore) setResult({ key, report: res.data })
            })
            .catch((err) => {
                if (ignore) return
                setResult({ key, report: null })
                toast.error(errorMessage(err, "Failed to load the revenue report."))
            })
        return () => {
            ignore = true
        }
    }, [period, date, key])

    const isLoading = result?.key !== key
    const report = isLoading ? null : result.report

    const now = currentMonth()
    const isCurrent = shown.year === now.year && (period === "MONTHLY" || shown.month === now.month)

    function changePeriod(next: string) {
        setPeriod(next as ReportPeriod)
        setShown(currentMonth())
    }

    // A running period is only compared up to the same point of the last one.
    const comparedTo = isCurrent
        ? period === "DAILY" ? "same days last month" : "same time last year"
        : rangeLabel(period, move(period, shown, -1))

    return (
        <Tabs value={period} onValueChange={changePeriod} className="gap-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold">Revenue</h1>
                    <p className="text-muted-foreground mt-1">Money received from paid orders.</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    {period !== "ANNUAL" && (
                        <div className="flex items-center gap-1">
                            <Button variant="outline" size="icon" aria-label="Previous" onClick={() => setShown(move(period, shown, -1))}>
                                <ChevronLeft className="size-4" />
                            </Button>
                            <span className="min-w-36 text-center text-sm font-medium" aria-live="polite">{rangeLabel(period, shown)}</span>
                            <Button variant="outline" size="icon" aria-label="Next" disabled={isCurrent} onClick={() => setShown(move(period, shown, 1))}>
                                <ChevronRight className="size-4" />
                            </Button>
                        </div>
                    )}
                    <TabsList>
                        <TabsTrigger value="DAILY">Daily</TabsTrigger>
                        <TabsTrigger value="MONTHLY">Monthly</TabsTrigger>
                        <TabsTrigger value="ANNUAL">Annual</TabsTrigger>
                    </TabsList>
                </div>
            </div>

            <TabsContent value={period}>
                <SummaryCards report={report} isLoading={isLoading} comparedTo={comparedTo} />
            </TabsContent>
        </Tabs>
    )
}

function average(revenue: number, orders: number) {
    return orders === 0 ? 0 : revenue / orders
}

function SummaryCards({ report, isLoading, comparedTo }: { report: RevenueReport | null; isLoading: boolean; comparedTo: string }) {
    const cards = [
        {
            label: "Revenue",
            value: report && formatMoney(report.revenue),
            current: report?.revenue,
            previous: report?.previousRevenue,
        },
        {
            label: "Paid orders",
            value: report && report.orders.toLocaleString("en-US"),
            current: report?.orders,
            previous: report?.previousOrders,
        },
        {
            label: "Average order",
            value: report && formatMoney(average(report.revenue, report.orders)),
            current: report ? average(report.revenue, report.orders) : undefined,
            previous: report?.previousRevenue == null ? null : average(report.previousRevenue, report.previousOrders ?? 0),
        },
    ]

    return (
        <div className="grid gap-4 sm:grid-cols-3">
            {cards.map((card) => (
                <Card key={card.label} size="sm">
                    <CardContent className="gap-1">
                        <p className="text-muted-foreground text-sm">{card.label}</p>
                        {isLoading ? (
                            <Skeleton className="h-13 w-32" />
                        ) : (
                            <>
                                <p className="text-2xl font-semibold tabular-nums">{card.value ?? "-"}</p>
                                <Change current={card.current} previous={card.previous} comparedTo={comparedTo} />
                            </>
                        )}
                    </CardContent>
                </Card>
            ))}
        </div>
    )
}

// How much a number went up or down against the previous period.
function Change({ current, previous, comparedTo }: { current?: number; previous?: number | null; comparedTo: string }) {
    if (current === undefined) return null
    if (previous == null) return <p className="text-muted-foreground text-xs">All years</p>
    if (previous === 0) return <p className="text-muted-foreground text-xs">No earlier sales to compare</p>

    const percent = ((current - previous) / previous) * 100
    const isUp = percent >= 0
    const Icon = isUp ? ArrowUp : ArrowDown
    return (
        <p className="text-muted-foreground flex items-center gap-1 text-xs">
            <span className={`flex items-center gap-0.5 font-medium ${isUp ? "text-emerald-700 dark:text-emerald-400" : "text-destructive"}`}>
                <Icon className="size-3" aria-label={isUp ? "Up" : "Down"} />
                {Math.abs(percent).toFixed(1)}%
            </span>
            vs {comparedTo}
        </p>
    )
}

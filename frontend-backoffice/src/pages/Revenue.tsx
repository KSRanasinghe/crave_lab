import { useEffect, useState } from "react"
import { isAxiosError } from "axios"
import toast from "react-hot-toast"
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight } from "lucide-react"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { api } from "@/lib/api"
import type { BestSeller, ReportPeriod, RevenuePoint, RevenueReport } from "@/types/revenue"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]

type Month = { year: number; month: number } // month is 1-12

function errorMessage(err: unknown, fallback: string) {
    return (isAxiosError(err) ? err.response?.data?.message : null) ?? fallback
}

function formatAmount(amount: number) {
    return amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function formatMoney(amount: number) {
    return `Rs ${formatAmount(amount)}`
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

            <TabsContent value={period} className="space-y-4">
                <SummaryCards report={report} isLoading={isLoading} comparedTo={comparedTo} />
                {isLoading ? (
                    <Skeleton className="h-80 w-full rounded-xl" />
                ) : !report || report.orders === 0 ? (
                    <Card>
                        <CardContent className="text-muted-foreground py-16 text-center">
                            {report ? "No sales to show" : "Could not load the report"}
                        </CardContent>
                    </Card>
                ) : (
                    <>
                        <RevenueChart period={period} points={report.points} isRunning={isCurrent} />
                        <div className="grid items-start gap-4 lg:grid-cols-3">
                            <PaymentsTable key={key} period={period} points={report.points} isRunning={isCurrent} />
                            <BestSellersTable bestSellers={report.bestSellers} totalRevenue={report.revenue} />
                        </div>
                    </>
                )}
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

const CHART_TITLES: Record<ReportPeriod, string> = {
    DAILY: "Revenue per day (Rs)",
    MONTHLY: "Revenue per month (Rs)",
    ANNUAL: "Revenue per year (Rs)",
}

// Labels come as 2026-12-24, 2026-12 or 2026.
function shortLabel(label: string) {
    const [year, month, day] = label.split("-")
    if (day) return String(Number(day))
    return month ? MONTH_NAMES[Number(month) - 1].slice(0, 3) : year
}

function fullLabel(label: string) {
    const [year, month, day] = label.split("-")
    return [day && Number(day), month && MONTH_NAMES[Number(month) - 1], year].filter(Boolean).join(" ")
}

type PointsProps = { period: ReportPeriod; points: RevenuePoint[]; isRunning: boolean }

function RevenueChart({ period, points, isRunning }: PointsProps) {
    const highest = Math.max(0, ...points.map((point) => point.revenue))
    const lastLabel = points.at(-1)?.label

    // The day, month or year still going on gets a lighter bar.
    const bars = points.map((point) => ({
        ...point,
        fill: isRunning && point.label === lastLabel ? "color-mix(in oklab, var(--chart-1) 50%, var(--card))" : "var(--chart-1)",
    }))

    return (
        <Card size="sm">
            <CardHeader>
                <CardTitle>{CHART_TITLES[period]}</CardTitle>
            </CardHeader>
            <CardContent>
                <ChartContainer config={{ revenue: { label: "Revenue" } }} className="aspect-auto h-64 w-full">
                    <BarChart data={bars}>
                        <CartesianGrid vertical={false} />
                        <XAxis dataKey="label" tickFormatter={shortLabel} tickLine={false} axisLine={false} interval="equidistantPreserveStart" />
                        <YAxis
                            width="auto"
                            niceTicks="snap125"
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={(value: number) => value.toLocaleString("en-US", { notation: highest < 10000 ? "standard" : "compact" })}
                        />
                        <ChartTooltip
                            content={
                                <ChartTooltipContent
                                    labelFormatter={(label) => fullLabel(String(label)) + (isRunning && label === lastLabel ? " (so far)" : "")}
                                    formatter={(value, _name, item) => (
                                        <div className="grid gap-0.5">
                                            <span className="font-medium tabular-nums">{formatMoney(Number(value))}</span>
                                            <span className="text-muted-foreground">
                                                {item.payload.orders} paid {item.payload.orders === 1 ? "order" : "orders"}
                                            </span>
                                        </div>
                                    )}
                                />
                            }
                        />
                        <Bar dataKey="revenue" maxBarSize={24} radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ChartContainer>
            </CardContent>
        </Card>
    )
}

const ROWS_SHOWN = 6
const RUNNING_NAMES: Record<ReportPeriod, string> = { DAILY: "Today", MONTHLY: "This month", ANNUAL: "This year" }
const PERIOD_HEADS: Record<ReportPeriod, string> = { DAILY: "Day", MONTHLY: "Month", ANNUAL: "Year" }

function PaymentsTable({ period, points, isRunning }: PointsProps) {
    const [showAll, setShowAll] = useState(false)

    const newestFirst = [...points].reverse()
    const rows = showAll ? newestFirst : newestFirst.slice(0, ROWS_SHOWN)
    const sum = (field: "orders" | "cash" | "card" | "online" | "revenue") => points.reduce((total, point) => total + point[field], 0)
    // Online only gets a column once there are online payments.
    const hasOnline = sum("online") > 0

    return (
        <Card size="sm" className="lg:col-span-2">
            <CardHeader>
                <CardTitle>How it was paid (Rs)</CardTitle>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>{PERIOD_HEADS[period]}</TableHead>
                            <TableHead className="text-right">Orders</TableHead>
                            <TableHead className="text-right">Cash</TableHead>
                            <TableHead className="text-right">Card</TableHead>
                            {hasOnline && <TableHead className="text-right">Online</TableHead>}
                            <TableHead className="text-right">Total</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {rows.map((point, index) => (
                            <TableRow key={point.label}>
                                <TableCell>
                                    {isRunning && index === 0 ? RUNNING_NAMES[period] : fullLabel(point.label).replace(/ \d{4}$/, "")}
                                </TableCell>
                                <TableCell className="text-right tabular-nums">{point.orders.toLocaleString("en-US")}</TableCell>
                                <TableCell className="text-right tabular-nums">{formatAmount(point.cash)}</TableCell>
                                <TableCell className="text-right tabular-nums">{formatAmount(point.card)}</TableCell>
                                {hasOnline && <TableCell className="text-right tabular-nums">{formatAmount(point.online)}</TableCell>}
                                <TableCell className="text-right font-medium tabular-nums">{formatAmount(point.revenue)}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                    <TableFooter>
                        <TableRow>
                            <TableCell>Total</TableCell>
                            <TableCell className="text-right tabular-nums">{sum("orders").toLocaleString("en-US")}</TableCell>
                            <TableCell className="text-right tabular-nums">{formatAmount(sum("cash"))}</TableCell>
                            <TableCell className="text-right tabular-nums">{formatAmount(sum("card"))}</TableCell>
                            {hasOnline && <TableCell className="text-right tabular-nums">{formatAmount(sum("online"))}</TableCell>}
                            <TableCell className="text-right tabular-nums">{formatAmount(sum("revenue"))}</TableCell>
                        </TableRow>
                    </TableFooter>
                </Table>
                {points.length > ROWS_SHOWN && (
                    <Button variant="ghost" size="sm" className="mt-2 w-full" onClick={() => setShowAll(!showAll)}>
                        {showAll ? "Show less" : `Show all ${points.length} ${PERIOD_HEADS[period].toLowerCase()}s`}
                    </Button>
                )}
            </CardContent>
        </Card>
    )
}

function BestSellersTable({ bestSellers, totalRevenue }: { bestSellers: BestSeller[]; totalRevenue: number }) {
    // The backend sends only the top 5, so the rest is what's left of the total.
    const everythingElse = totalRevenue - bestSellers.reduce((total, item) => total + item.revenue, 0)

    return (
        <Card size="sm">
            <CardHeader>
                <CardTitle>Best sellers (Rs)</CardTitle>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Item</TableHead>
                            <TableHead className="text-right">Sold</TableHead>
                            <TableHead className="text-right">Revenue</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {bestSellers.map((item, index) => (
                            <TableRow key={index}>
                                <TableCell className="whitespace-normal">
                                    {item.name}
                                    {item.portionType === "LARGE" && " (Large)"}
                                </TableCell>
                                <TableCell className="text-right tabular-nums">{item.quantity.toLocaleString("en-US")}</TableCell>
                                <TableCell className="text-right font-medium tabular-nums">{formatAmount(item.revenue)}</TableCell>
                            </TableRow>
                        ))}
                        {everythingElse >= 0.01 && (
                            <TableRow className="text-muted-foreground">
                                <TableCell colSpan={2}>Everything else</TableCell>
                                <TableCell className="text-right tabular-nums">{formatAmount(everythingElse)}</TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    )
}

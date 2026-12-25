import { useEffect, useRef, useState } from "react"
import { isAxiosError } from "axios"
import toast from "react-hot-toast"
import { ChevronLeft, ChevronRight, Clock } from "lucide-react"
import { api } from "@/lib/api"
import { useAuth } from "@/context/auth-context"
import { useOrderUpdates } from "@/hooks/use-order-updates"
import type { Order, OrderPage, OrderStatus } from "@/types/order"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const PAGE_SIZE = 10

function errorMessage(err: unknown, fallback: string) {
    return (isAxiosError(err) ? err.response?.data?.message : null) ?? fallback
}

const ORDER_TYPE_LABEL: Record<Order["orderType"], string> = {
    DELIVERY: "Delivery",
    PICKUP: "Pickup",
}

// Everything after cooking, so not Pending or Preparing.
const COOKED_STATUSES: OrderStatus[] = ["COMPLETED", "OUT_FOR_DELIVERY", "DELIVERED", "READY_FOR_PICKUP", "PICKED_UP"]

function greeting(hour: number) {
    if (hour < 12) return "Good morning"
    if (hour < 18) return "Good afternoon"
    return "Good evening"
}

// Kitchen's whole job in one page (see PRD 5.3): a live queue (FIFO - oldest
// order first), one status button at a time, and today's finished orders.
export default function KitchenDashboard() {
    const { auth } = useAuth()
    const [now, setNow] = useState(new Date())
    const [queue, setQueue] = useState<Order[] | null>(null)
    const [actingUuid, setActingUuid] = useState<string | null>(null)
    const [refreshKey, setRefreshKey] = useState(0)
    const latestLoad = useRef(0)

    useEffect(() => {
        const interval = setInterval(() => setNow(new Date()), 1000)
        return () => clearInterval(interval)
    }, [])

    function loadQueue() {
        // Ignore a slow older answer, so it can't replace a newer one.
        const load = ++latestLoad.current
        api.get<Order[]>("/api/backoffice/orders/kitchen-queue")
            .then((res) => {
                if (load === latestLoad.current) setQueue(res.data)
            })
            .catch((err) => toast.error(errorMessage(err, "Failed to load the kitchen queue."), { id: "kitchen-queue" }))
    }

    useEffect(loadQueue, [])

    // Live updates for both the queue and the finished list.
    useOrderUpdates(() => {
        loadQueue()
        setRefreshKey((k) => k + 1)
    })

    const pendingCount = queue?.filter((order) => order.status === "PENDING").length ?? 0
    const nextOrder = queue?.[0] ?? null
    const restOfQueue = queue?.slice(1) ?? []

    async function advanceStatus(order: Order) {
        const action = order.status === "PENDING" ? "start-preparing" : "complete"
        setActingUuid(order.uuid)
        try {
            await api.patch(`/api/backoffice/orders/${order.uuid}/${action}`)
            loadQueue()
        } catch (err) {
            toast.error(errorMessage(err, "Failed to update the order."))
        } finally {
            setActingUuid(null)
        }
    }

    return (
        <div className="grid items-start gap-4 lg:grid-cols-3">
            <div className="@container space-y-4 lg:col-span-1">
                <div>
                    <h1 className="text-2xl font-semibold">
                        {greeting(now.getHours())}, {auth?.username}
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        {now.toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
                    </p>
                </div>

                {/* @container: this column is 1/3-width from lg up, so these two
                    cards need to react to their own width, not the viewport -
                    fine side by side on a tablet, too narrow right after the
                    3-column split kicks in (1024-1280px). */}
                <div className="grid grid-cols-1 gap-4 @lg:grid-cols-2">
                    <Card className="from-primary/10 bg-linear-to-br to-transparent">
                        <CardContent className="flex flex-col items-center justify-center gap-1 py-6 text-center">
                            <Clock className="text-primary mb-1 size-5" />
                            <p className="text-primary text-4xl font-bold tracking-tight tabular-nums">
                                {now.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true })}
                            </p>
                            <p className="text-muted-foreground text-sm">Current time</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="flex flex-col items-center justify-center gap-2 py-6 text-center">
                            <div className="bg-primary/10 text-primary flex size-16 shrink-0 items-center justify-center rounded-full text-2xl font-semibold">
                                {pendingCount}
                            </div>
                            <p className="font-medium">Pending orders</p>
                            <p className="text-muted-foreground text-sm">Waiting to start prep.</p>
                        </CardContent>
                    </Card>
                </div>
            </div>

            <div className="space-y-4 lg:col-span-2">
                {/* The order being worked on right now doesn't depend on which
                    tab is selected - only the table below it does. */}
                {queue === null ? (
                    <Skeleton className="h-48 w-full rounded-lg" />
                ) : nextOrder ? (
                    <NextOrderCard order={nextOrder} busy={actingUuid === nextOrder.uuid} onAdvance={advanceStatus} />
                ) : (
                    <p className="text-muted-foreground rounded-lg border p-6 text-center">No orders in the queue right now.</p>
                )}

                <Tabs defaultValue="unfinished">
                    <TabsList>
                        <TabsTrigger value="unfinished">Unfinished</TabsTrigger>
                        <TabsTrigger value="finished">Finished</TabsTrigger>
                    </TabsList>

                    <TabsContent value="unfinished" className="pt-4">
                        {restOfQueue.length > 0 ? (
                            <QueueTable orders={restOfQueue} />
                        ) : (
                            queue !== null && <p className="text-muted-foreground rounded-lg border p-6 text-center">Nothing else queued up.</p>
                        )}
                    </TabsContent>

                    <TabsContent value="finished" className="pt-4">
                        <FinishedToday refreshKey={refreshKey} />
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    )
}

type NextOrderCardProps = {
    order: Order
    busy: boolean
    onAdvance: (order: Order) => void
}

// The order the kitchen should be working on right now - FIFO means it's
// always the oldest PENDING/PREPARING order, never a pick from the list.
function NextOrderCard({ order, busy, onAdvance }: NextOrderCardProps) {
    const isPreparing = order.status === "PREPARING"

    return (
        <Card>
            <CardContent>
                <div className="flex items-start justify-between gap-2">
                    <div>
                        <p className="text-muted-foreground text-sm">Next up</p>
                        <p className="text-lg font-semibold">Order #{order.orderNumber}</p>
                    </div>
                    <Badge variant={isPreparing ? "secondary" : "outline"}>{isPreparing ? "Preparing" : "Pending"}</Badge>
                </div>
                <p className="text-sm">
                    {order.customerName} &middot; {ORDER_TYPE_LABEL[order.orderType]}
                </p>
                <DishList order={order} />
                <Button onClick={() => onAdvance(order)} disabled={busy}>
                    {isPreparing ? "Complete" : "Start Prep"}
                </Button>
            </CardContent>
        </Card>
    )
}

function DishList({ order }: { order: Order }) {
    return (
        <ul className="space-y-1 text-sm">
            {order.items.map((item, i) => (
                <li key={i}>
                    {item.quantity}x {item.menuItemName}
                    {item.portionType === "LARGE" && " (Large)"}
                </li>
            ))}
        </ul>
    )
}

// Opens the dishes of an order that isn't the current one (see PRD 5.3).
function ViewDishesButton({ order }: { order: Order }) {
    const [open, setOpen] = useState(false)

    return (
        <>
            <Button variant="outline" size="sm" aria-label={`View order ${order.orderNumber}`} onClick={() => setOpen(true)}>
                View
            </Button>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Order #{order.orderNumber}</DialogTitle>
                        <DialogDescription>
                            {order.customerName} &middot; {ORDER_TYPE_LABEL[order.orderType]}
                        </DialogDescription>
                    </DialogHeader>
                    <DishList order={order} />
                </DialogContent>
            </Dialog>
        </>
    )
}

// The rest of today's active queue - read only, so the kitchen always works
// the FIFO card above instead of jumping ahead to a later order.
function QueueTable({ orders }: { orders: Order[] }) {
    return (
        <div className="space-y-3">
            <div className="space-y-3 sm:hidden">
                {orders.map((order) => (
                    <Card key={order.uuid} size="sm">
                        <CardContent>
                            <div className="flex items-start justify-between gap-2">
                                <p className="font-medium">Order #{order.orderNumber}</p>
                                <Badge variant={order.status === "PREPARING" ? "secondary" : "outline"}>
                                    {order.status === "PREPARING" ? "Preparing" : "Pending"}
                                </Badge>
                            </div>
                            <p className="text-sm">{order.customerName}</p>
                            <div className="flex items-center justify-between gap-2">
                                <p className="text-muted-foreground text-sm">
                                    {ORDER_TYPE_LABEL[order.orderType]} &middot; {new Date(order.createdAt).toLocaleTimeString()}
                                </p>
                                <ViewDishesButton order={order} />
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="hidden overflow-x-auto rounded-lg border sm:block">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Order #</TableHead>
                            <TableHead>Customer</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Placed</TableHead>
                            <TableHead className="text-right">Dishes</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {orders.map((order) => (
                            <TableRow key={order.uuid}>
                                <TableCell className="font-medium">#{order.orderNumber}</TableCell>
                                <TableCell>{order.customerName}</TableCell>
                                <TableCell>{ORDER_TYPE_LABEL[order.orderType]}</TableCell>
                                <TableCell>
                                    <Badge variant={order.status === "PREPARING" ? "secondary" : "outline"}>
                                        {order.status === "PREPARING" ? "Preparing" : "Pending"}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-muted-foreground text-right">
                                    {new Date(order.createdAt).toLocaleTimeString()}
                                </TableCell>
                                <TableCell className="text-right">
                                    <ViewDishesButton order={order} />
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}

// All of today's cooked orders, even after the Cashier hands them over.
function FinishedToday({ refreshKey }: { refreshKey: number }) {
    const [page, setPage] = useState(0)
    const [data, setData] = useState<OrderPage | null>(null)

    useEffect(() => {
        // Ignore a slow answer for an older request.
        let ignore = false
        api.get<OrderPage>("/api/backoffice/orders", { params: { status: COOKED_STATUSES, todayOnly: true, page, size: PAGE_SIZE } })
            .then((res) => {
                if (ignore) return
                // This page is empty now (a new day started), so go back one page.
                if (page > 0 && res.data.entries.length === 0) setPage(page - 1)
                else setData(res.data)
            })
            .catch((err) => {
                if (!ignore) toast.error(errorMessage(err, "Failed to load finished orders."), { id: "kitchen-finished" })
            })
        return () => {
            ignore = true
        }
    }, [page, refreshKey])

    const isLoading = data === null || data.page !== page

    return (
        <div className="space-y-4">
            <div className="space-y-3 sm:hidden">
                {data === null &&
                    Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-lg" />)}
                {data?.entries.length === 0 && (
                    <p className="text-muted-foreground rounded-lg border p-6 text-center">No finished orders yet today.</p>
                )}
                {data?.entries.map((order) => (
                    <Card key={order.uuid} size="sm">
                        <CardContent>
                            <p className="font-medium">Order #{order.orderNumber}</p>
                            <p className="text-sm">{order.customerName}</p>
                            <div className="flex items-center justify-between gap-2">
                                <p className="text-muted-foreground text-sm">
                                    {ORDER_TYPE_LABEL[order.orderType]} &middot; {new Date(order.createdAt).toLocaleTimeString()}
                                </p>
                                <ViewDishesButton order={order} />
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="hidden overflow-x-auto rounded-lg border sm:block">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Order #</TableHead>
                            <TableHead>Customer</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead className="text-right">Placed</TableHead>
                            <TableHead className="text-right">Dishes</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {data === null &&
                            Array.from({ length: 3 }).map((_, i) => (
                                <TableRow key={i}>
                                    <TableCell colSpan={5}>
                                        <Skeleton className="h-5 w-full" />
                                    </TableCell>
                                </TableRow>
                            ))}

                        {data?.entries.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={5} className="text-muted-foreground text-center">
                                    No finished orders yet today.
                                </TableCell>
                            </TableRow>
                        )}

                        {data?.entries.map((order) => (
                            <TableRow key={order.uuid}>
                                <TableCell className="font-medium">#{order.orderNumber}</TableCell>
                                <TableCell>{order.customerName}</TableCell>
                                <TableCell>{ORDER_TYPE_LABEL[order.orderType]}</TableCell>
                                <TableCell className="text-muted-foreground text-right">
                                    {new Date(order.createdAt).toLocaleTimeString()}
                                </TableCell>
                                <TableCell className="text-right">
                                    <ViewDishesButton order={order} />
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            {data !== null && data.totalPages > 1 && (
                <div className="flex items-center justify-between">
                    <p className="text-muted-foreground text-sm">
                        Page {page + 1} of {data.totalPages} ({data.totalElements} total)
                    </p>
                    <div className="flex gap-2">
                        <Button variant="outline" size="sm" disabled={page === 0 || isLoading} onClick={() => setPage(page - 1)}>
                            <ChevronLeft className="size-4" />
                            Previous
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={page + 1 >= data.totalPages || isLoading}
                            onClick={() => setPage(page + 1)}
                        >
                            Next
                            <ChevronRight className="size-4" />
                        </Button>
                    </div>
                </div>
            )}
        </div>
    )
}

import { useEffect, useRef, useState } from "react"
import { isAxiosError } from "axios"
import toast from "react-hot-toast"
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react"
import { api } from "@/lib/api"
import { useAuth } from "@/context/auth-context"
import type { Order, OrderPage, OrderStatus, PaymentStatus } from "@/types/order"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import ComingSoon from "@/pages/ComingSoon"

const PAGE_SIZE = 10

// DELIVERED/PICKED_UP are the only "done" states - everything else is still
// something the Cashier or Kitchen needs to act on (see PRD 5.1, 5.2, 5.3).
const UNFINISHED_STATUSES: OrderStatus[] = ["PENDING", "PREPARING", "COMPLETED", "OUT_FOR_DELIVERY", "READY_FOR_PICKUP"]
const FINISHED_STATUSES: OrderStatus[] = ["DELIVERED", "PICKED_UP"]

function errorMessage(err: unknown, fallback: string) {
    return (isAxiosError(err) ? err.response?.data?.message : null) ?? fallback
}

const STATUS_BADGE: Record<OrderStatus, { label: string; variant: "default" | "secondary" | "outline" }> = {
    PENDING: { label: "Pending", variant: "outline" },
    PREPARING: { label: "Preparing", variant: "secondary" },
    COMPLETED: { label: "Ready for handoff", variant: "secondary" },
    OUT_FOR_DELIVERY: { label: "Out for delivery", variant: "secondary" },
    READY_FOR_PICKUP: { label: "Ready for pickup", variant: "secondary" },
    DELIVERED: { label: "Delivered", variant: "default" },
    PICKED_UP: { label: "Picked up", variant: "default" },
}

const PAYMENT_BADGE: Record<PaymentStatus, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
    PENDING: { label: "Payment pending", variant: "outline" },
    SUCCEEDED: { label: "Paid", variant: "default" },
    FAILED: { label: "Payment failed", variant: "destructive" },
    REFUNDED: { label: "Refunded", variant: "secondary" },
}

const ORDER_TYPE_LABEL: Record<Order["orderType"], string> = {
    DELIVERY: "Delivery",
    PICKUP: "Pickup",
}

// /orders is shared by all three roles (see nav-items.tsx), but only Super
// Admin's screen (#56) is built so far - Cashier's working queue (#39) and
// Kitchen's queue (#40) still show the placeholder until those are built.
export default function Orders() {
    const { auth } = useAuth()
    if (auth?.role !== "SUPER_ADMIN") return <ComingSoon title="Orders" />

    return <SuperAdminOrders />
}

// Super Admin's read-only order oversight screen (see PRD 5.1) - no actions,
// no detail view. Searching or changing an order's status is Cashier's/
// Kitchen's job.
function SuperAdminOrders() {
    const [searchInput, setSearchInput] = useState("")
    const [searchQuery, setSearchQuery] = useState("")
    const [searchPage, setSearchPage] = useState(0)
    const [searchData, setSearchData] = useState<OrderPage | null>(null)
    const requestedSearchPage = useRef(searchPage)

    useEffect(() => {
        const timeout = setTimeout(() => {
            setSearchQuery(searchInput.trim())
            setSearchPage(0)
        }, 400)
        return () => clearTimeout(timeout)
    }, [searchInput])

    useEffect(() => {
        if (!searchQuery) return
        requestedSearchPage.current = searchPage
        api.get<OrderPage>("/api/backoffice/orders/search", { params: { query: searchQuery, page: searchPage, size: PAGE_SIZE } })
            .then((res) => {
                if (requestedSearchPage.current === searchPage) setSearchData(res.data)
            })
            .catch((err) => toast.error(errorMessage(err, "Failed to search orders.")))
    }, [searchQuery, searchPage])

    const [unfinishedPage, setUnfinishedPage] = useState(0)
    const [unfinishedData, setUnfinishedData] = useState<OrderPage | null>(null)
    const requestedUnfinishedPage = useRef(unfinishedPage)

    useEffect(() => {
        requestedUnfinishedPage.current = unfinishedPage
        api.get<OrderPage>("/api/backoffice/orders", { params: { status: UNFINISHED_STATUSES, page: unfinishedPage, size: PAGE_SIZE } })
            .then((res) => {
                if (requestedUnfinishedPage.current === unfinishedPage) setUnfinishedData(res.data)
            })
            .catch((err) => toast.error(errorMessage(err, "Failed to load unfinished orders.")))
    }, [unfinishedPage])

    const [finishedPage, setFinishedPage] = useState(0)
    const [finishedData, setFinishedData] = useState<OrderPage | null>(null)
    const requestedFinishedPage = useRef(finishedPage)

    useEffect(() => {
        requestedFinishedPage.current = finishedPage
        api.get<OrderPage>("/api/backoffice/orders", { params: { status: FINISHED_STATUSES, page: finishedPage, size: PAGE_SIZE } })
            .then((res) => {
                if (requestedFinishedPage.current === finishedPage) setFinishedData(res.data)
            })
            .catch((err) => toast.error(errorMessage(err, "Failed to load finished orders.")))
    }, [finishedPage])

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-semibold">Orders</h1>
                <p className="text-muted-foreground mt-1">Search or review every order - view only.</p>
            </div>

            <div className="relative">
                <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                <Input
                    placeholder="Search by order number, customer name or phone"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    className="pr-9 pl-9"
                />
                {searchInput && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="absolute top-1/2 right-1 -translate-y-1/2"
                        onClick={() => {
                            setSearchInput("")
                            setSearchQuery("")
                            setSearchPage(0)
                        }}
                    >
                        <X className="size-4" />
                        <span className="sr-only">Clear search</span>
                    </Button>
                )}
            </div>

            {searchQuery ? (
                <OrderListSection
                    data={searchData}
                    page={searchPage}
                    onPageChange={setSearchPage}
                    emptyText="No orders match your search."
                />
            ) : (
                <Tabs defaultValue="unfinished">
                    <TabsList>
                        <TabsTrigger value="unfinished">Unfinished</TabsTrigger>
                        <TabsTrigger value="finished">Finished</TabsTrigger>
                    </TabsList>
                    <TabsContent value="unfinished" className="pt-4">
                        <OrderListSection
                            data={unfinishedData}
                            page={unfinishedPage}
                            onPageChange={setUnfinishedPage}
                            emptyText="No unfinished orders."
                        />
                    </TabsContent>
                    <TabsContent value="finished" className="pt-4">
                        <OrderListSection
                            data={finishedData}
                            page={finishedPage}
                            onPageChange={setFinishedPage}
                            emptyText="No finished orders yet."
                        />
                    </TabsContent>
                </Tabs>
            )}
        </div>
    )
}

type OrderListSectionProps = {
    data: OrderPage | null
    page: number
    onPageChange: (page: number) => void
    emptyText: string
}

function OrderListSection({ data, page, onPageChange, emptyText }: OrderListSectionProps) {
    const isLoading = data === null || data.page !== page

    return (
        <div className="space-y-4">
            {data === null && (
                <div className="space-y-3 sm:hidden">
                    {Array.from({ length: 3 }).map((_, i) => (
                        <Skeleton key={i} className="h-28 w-full rounded-lg" />
                    ))}
                </div>
            )}

            {data?.entries.length === 0 && (
                <p className="text-muted-foreground rounded-lg border p-6 text-center sm:hidden">{emptyText}</p>
            )}

            {/* Mobile: one card per order. */}
            <div className="space-y-3 sm:hidden">
                {data?.entries.map((order) => (
                    <Card key={order.uuid} size="sm">
                        <CardContent>
                            <div className="flex items-start justify-between gap-2">
                                <p className="font-medium">Order #{order.orderNumber}</p>
                                <Badge variant={STATUS_BADGE[order.status].variant}>{STATUS_BADGE[order.status].label}</Badge>
                            </div>
                            <p className="text-sm">
                                {order.customerName} &middot; {order.customerPhone}
                            </p>
                            <p className="text-muted-foreground text-sm">
                                {ORDER_TYPE_LABEL[order.orderType]} &middot; {new Date(order.createdAt).toLocaleString()}
                            </p>
                            <div className="flex items-center justify-between gap-2">
                                <Badge variant={PAYMENT_BADGE[order.paymentStatus].variant}>
                                    {PAYMENT_BADGE[order.paymentStatus].label}
                                </Badge>
                                <p className="font-medium">{order.totalAmount.toFixed(2)}</p>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Desktop/tablet: the full table. */}
            <div className="hidden overflow-x-auto rounded-lg border sm:block">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Order #</TableHead>
                            <TableHead>Customer</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Payment</TableHead>
                            <TableHead className="text-right">Total</TableHead>
                            <TableHead className="text-right">Placed</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {data === null &&
                            Array.from({ length: 3 }).map((_, i) => (
                                <TableRow key={i}>
                                    <TableCell colSpan={7}>
                                        <Skeleton className="h-5 w-full" />
                                    </TableCell>
                                </TableRow>
                            ))}

                        {data?.entries.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={7} className="text-muted-foreground text-center">
                                    {emptyText}
                                </TableCell>
                            </TableRow>
                        )}

                        {data?.entries.map((order) => (
                            <TableRow key={order.uuid}>
                                <TableCell className="font-medium">#{order.orderNumber}</TableCell>
                                <TableCell>
                                    {order.customerName}
                                    <p className="text-muted-foreground text-sm">{order.customerPhone}</p>
                                </TableCell>
                                <TableCell>{ORDER_TYPE_LABEL[order.orderType]}</TableCell>
                                <TableCell>
                                    <Badge variant={STATUS_BADGE[order.status].variant}>{STATUS_BADGE[order.status].label}</Badge>
                                </TableCell>
                                <TableCell>
                                    <Badge variant={PAYMENT_BADGE[order.paymentStatus].variant}>
                                        {PAYMENT_BADGE[order.paymentStatus].label}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-right">{order.totalAmount.toFixed(2)}</TableCell>
                                <TableCell className="text-muted-foreground text-right">
                                    {new Date(order.createdAt).toLocaleString()}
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
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={page === 0 || isLoading}
                            onClick={() => onPageChange(page - 1)}
                        >
                            <ChevronLeft className="size-4" />
                            Previous
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={page + 1 >= data.totalPages || isLoading}
                            onClick={() => onPageChange(page + 1)}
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

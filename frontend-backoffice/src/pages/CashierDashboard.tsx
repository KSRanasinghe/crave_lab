import { useEffect, useRef, useState } from "react"
import { isAxiosError } from "axios"
import toast from "react-hot-toast"
import { Loader2, Plus, Trash2 } from "lucide-react"
import { api } from "@/lib/api"
import { useAuth } from "@/context/auth-context"
import type { MenuItem, PortionType } from "@/types/menu"
import type { ComboOffer } from "@/types/combo-offer"
import type { Order, OrderPage, OrderStatus, PaymentStatus } from "@/types/order"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "@/components/ui/combobox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { OrderBrowser } from "@/pages/Orders"

// How often to re-poll the currently-running order, so a status change made
// by Kitchen (who the Cashier has no other signal from) shows up on its own.
const CURRENT_ORDER_POLL_MS = 10_000

// The "currently running order" card only covers getting an order out of the
// kitchen - once the Cashier hands it off (Ready for pickup/Out for delivery),
// the rest (Picked up/Delivered) is tracked from the Orders tab instead, so
// the card frees up for the next order right away.
const CURRENT_ORDER_STATUSES: OrderStatus[] = ["PENDING", "PREPARING", "COMPLETED"]

function errorMessage(err: unknown, fallback: string) {
    return (isAxiosError(err) ? err.response?.data?.message : null) ?? fallback
}

function greeting(hour: number) {
    if (hour < 12) return "Good morning"
    if (hour < 18) return "Good afternoon"
    return "Good evening"
}

function portionLabel(portionType: PortionType): string {
    return portionType === "NORMAL" ? "Normal" : "Large"
}

// Status gets the bold badge and payment the muted one on the "currently
// running order" card - the order's progress is what the Cashier is tracking
// there, payment is secondary info.
const STATUS_BADGE: Record<OrderStatus, { label: string; variant: "default" | "secondary" | "outline" }> = {
    PENDING: { label: "Pending", variant: "default" },
    PREPARING: { label: "Preparing", variant: "default" },
    COMPLETED: { label: "Ready for handoff", variant: "default" },
    OUT_FOR_DELIVERY: { label: "Out for delivery", variant: "default" },
    READY_FOR_PICKUP: { label: "Ready for pickup", variant: "default" },
    DELIVERED: { label: "Delivered", variant: "default" },
    PICKED_UP: { label: "Picked up", variant: "default" },
}

const PAYMENT_BADGE: Record<PaymentStatus, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
    PENDING: { label: "Payment pending", variant: "outline" },
    SUCCEEDED: { label: "Paid", variant: "secondary" },
    FAILED: { label: "Payment failed", variant: "destructive" },
    REFUNDED: { label: "Refunded", variant: "secondary" },
}

// What the Cashier can do next to an order (see PRD 5.2) - mark it paid
// and/or move it to its next status, independently of each other.
function nextCashierStatus(order: Order): { label: string; endpoint: string } | null {
    if (order.status === "COMPLETED" && order.orderType === "PICKUP") return { label: "Ready for pickup", endpoint: "ready-for-pickup" }
    if (order.status === "READY_FOR_PICKUP") return { label: "Picked up", endpoint: "picked-up" }
    if (order.status === "COMPLETED" && order.orderType === "DELIVERY") return { label: "Out for delivery", endpoint: "out-for-delivery" }
    if (order.status === "OUT_FOR_DELIVERY") return { label: "Delivered", endpoint: "delivered" }
    return null
}

// Mark-paid and status-advance buttons for one order - used both by the
// "last order placed" tracker and the Orders tab's list.
function CashierOrderActions({ order, onDone }: { order: Order; onDone: () => void }) {
    const [busy, setBusy] = useState(false)

    async function markPaid(paymentMethod: "CASH" | "CARD") {
        setBusy(true)
        try {
            await api.patch(`/api/backoffice/orders/${order.uuid}/mark-paid`, { paymentMethod })
            toast.success(`Order #${order.orderNumber} marked paid.`)
            onDone()
        } catch (err) {
            toast.error(errorMessage(err, "Failed to mark the order paid."))
        } finally {
            setBusy(false)
        }
    }

    async function advance(endpoint: string, label: string) {
        setBusy(true)
        try {
            await api.patch(`/api/backoffice/orders/${order.uuid}/${endpoint}`)
            toast.success(`Order #${order.orderNumber} marked ${label.toLowerCase()}.`)
            onDone()
        } catch (err) {
            toast.error(errorMessage(err, "Failed to update the order."))
        } finally {
            setBusy(false)
        }
    }

    const nextStatus = nextCashierStatus(order)
    if (order.paymentStatus !== "PENDING" && !nextStatus) return null

    return (
        <div className="flex flex-wrap justify-end gap-2">
            {order.paymentStatus === "PENDING" && (
                <>
                    <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => markPaid("CASH")}>
                        Cash
                    </Button>
                    <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => markPaid("CARD")}>
                        Card
                    </Button>
                </>
            )}
            {nextStatus && (
                <Button type="button" size="sm" disabled={busy} onClick={() => advance(nextStatus.endpoint, nextStatus.label)}>
                    {busy && <Loader2 className="size-4 animate-spin" />}
                    {nextStatus.label}
                </Button>
            )}
        </div>
    )
}

// Just the Cash/Card buttons, for the compact "Needs payment" table - no
// status-advance button there, since that table only lists what still needs paying.
function MarkPaidButtons({ order, onDone }: { order: Order; onDone: () => void }) {
    const [busy, setBusy] = useState(false)

    async function markPaid(paymentMethod: "CASH" | "CARD") {
        setBusy(true)
        try {
            await api.patch(`/api/backoffice/orders/${order.uuid}/mark-paid`, { paymentMethod })
            toast.success(`Order #${order.orderNumber} marked paid.`)
            onDone()
        } catch (err) {
            toast.error(errorMessage(err, "Failed to mark the order paid."))
        } finally {
            setBusy(false)
        }
    }

    return (
        <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => markPaid("CASH")}>
                Cash
            </Button>
            <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => markPaid("CARD")}>
                Card
            </Button>
        </div>
    )
}

// The orders still waiting on payment, so the Cashier doesn't have to switch
// to the Orders tab just to mark one paid. Payment, not order status, decides
// what belongs here, so it fetches the most recent orders and filters for that.
function UnpaidOrdersCard({ refreshKey, onPaid }: { refreshKey: number; onPaid: () => void }) {
    const [unpaidOrders, setUnpaidOrders] = useState<Order[] | null>(null)

    function reload() {
        api.get<OrderPage>("/api/backoffice/orders", { params: { size: 50 } })
            .then((res) => setUnpaidOrders(res.data.entries.filter((order) => order.paymentStatus === "PENDING")))
            .catch((err) => toast.error(errorMessage(err, "Failed to load orders awaiting payment.")))
    }

    useEffect(reload, [refreshKey])

    return (
        <Card>
            <CardContent>
                <p className="font-medium">Needs payment</p>
                {unpaidOrders !== null && unpaidOrders.length === 0 ? (
                    <p className="text-muted-foreground text-sm">No data yet.</p>
                ) : (
                    <div className="overflow-x-auto rounded-lg border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Order #</TableHead>
                                    <TableHead>Customer</TableHead>
                                    <TableHead className="text-right">Pay</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {unpaidOrders?.map((order) => (
                                    <TableRow key={order.uuid}>
                                        <TableCell className="font-medium">#{order.orderNumber}</TableCell>
                                        <TableCell>{order.customerName}</TableCell>
                                        <TableCell className="text-right">
                                            <MarkPaidButtons
                                                order={order}
                                                onDone={() => {
                                                    reload()
                                                    onPaid()
                                                }}
                                            />
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}

// Cashier's whole job in one page (see PRD 5.2): a walk-in order form and a
// view of every order that needs attention - no sidebar, just these two tabs.
export default function CashierDashboard() {
    const { auth } = useAuth()
    const [now] = useState(new Date())
    const [currentOrder, setCurrentOrder] = useState<Order | null>(null)
    const [currentOrderLoaded, setCurrentOrderLoaded] = useState(false)
    const [unpaidRefreshKey, setUnpaidRefreshKey] = useState(0)

    // The order the Cashier is working through right now: orders are handled
    // FIFO, so it's whichever PENDING/PREPARING/COMPLETED order arrived first -
    // not whatever was placed most recently. Kitchen moves it PENDING ->
    // PREPARING -> COMPLETED on its own; as soon as the Cashier hands it off
    // (Ready for pickup/Out for delivery) it drops out here and the
    // next-oldest order takes its place.
    function refreshCurrentOrder() {
        api.get<OrderPage>("/api/backoffice/orders", { params: { status: CURRENT_ORDER_STATUSES, size: 100 } })
            .then((res) => {
                const oldest = res.data.entries.reduce<Order | null>(
                    (earliest, order) => (!earliest || order.createdAt < earliest.createdAt ? order : earliest),
                    null,
                )
                setCurrentOrder(oldest)
            })
            .catch(() => {
                // Keep showing the last known state if the refresh fails.
            })
            .finally(() => setCurrentOrderLoaded(true))
    }

    // Poll too, not just on our own actions - Kitchen's status changes don't
    // otherwise reach this screen.
    useEffect(() => {
        refreshCurrentOrder()
        const interval = setInterval(refreshCurrentOrder, CURRENT_ORDER_POLL_MS)
        return () => clearInterval(interval)
    }, [])

    function refreshDashboard() {
        refreshCurrentOrder()
        setUnpaidRefreshKey((k) => k + 1)
    }

    return (
        <Tabs defaultValue="new-order">
            <TabsList>
                <TabsTrigger value="new-order">New Order</TabsTrigger>
                <TabsTrigger value="orders">Orders</TabsTrigger>
            </TabsList>

            <TabsContent value="new-order" className="pt-4">
                <div className="grid items-start gap-4 lg:grid-cols-3">
                    <div className="min-w-0 space-y-4 lg:col-span-1">
                        <Card>
                            <CardContent>
                                <h1 className="text-2xl font-semibold">
                                    {greeting(now.getHours())}, {auth?.username}
                                </h1>
                                <p className="text-muted-foreground mt-1">
                                    {now.toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
                                </p>
                            </CardContent>
                        </Card>

                        {currentOrder ? (
                            <Card>
                                <CardContent>
                                    <p className="text-muted-foreground text-sm">Currently running order</p>
                                    <div className="flex items-start justify-between gap-2">
                                        <p className="text-lg font-semibold">Order #{currentOrder.orderNumber}</p>
                                        <Badge variant={STATUS_BADGE[currentOrder.status].variant}>{STATUS_BADGE[currentOrder.status].label}</Badge>
                                    </div>
                                    <p className="text-sm">{currentOrder.customerName}</p>
                                    <ul className="space-y-1 text-sm">
                                        {currentOrder.items.map((item, i) => (
                                            <li key={`item-${i}`}>
                                                {item.quantity}x {item.menuItemName}
                                            </li>
                                        ))}
                                        {currentOrder.comboOffers.map((combo, i) => (
                                            <li key={`combo-${i}`}>
                                                {combo.quantity}x {combo.comboOfferName}
                                            </li>
                                        ))}
                                    </ul>
                                    <div className="flex items-center justify-between gap-2">
                                        <Badge variant={PAYMENT_BADGE[currentOrder.paymentStatus].variant}>
                                            {PAYMENT_BADGE[currentOrder.paymentStatus].label}
                                        </Badge>
                                        <p className="font-medium">{currentOrder.totalAmount.toFixed(2)}</p>
                                    </div>
                                    <CashierOrderActions order={currentOrder} onDone={refreshDashboard} />
                                </CardContent>
                            </Card>
                        ) : (
                            currentOrderLoaded && (
                                <p className="text-muted-foreground rounded-lg border p-6 text-center">No active orders right now.</p>
                            )
                        )}

                        <UnpaidOrdersCard refreshKey={unpaidRefreshKey} onPaid={refreshDashboard} />
                    </div>

                    <div className="min-w-0 lg:col-span-2">
                        <NewOrderForm
                            onOrderPlaced={() => {
                                refreshDashboard() // may now be the only unfinished order, or just join the queue behind an older one
                            }}
                        />
                    </div>
                </div>
            </TabsContent>

            <TabsContent value="orders" className="pt-4">
                <OrderBrowser renderActions={(order, onDone) => <CashierOrderActions order={order} onDone={onDone} />} />
            </TabsContent>
        </Tabs>
    )
}

type VariantOption = {
    variantUuid: string
    menuItemName: string
    portionType: PortionType
    categoryUuid: string
    price: number
    label: string
}

function buildVariantOptions(items: MenuItem[]): VariantOption[] {
    return items
        .filter((item) => item.active)
        .flatMap((item) =>
            item.variants.map((variant) => ({
                variantUuid: variant.uuid,
                menuItemName: item.name,
                portionType: variant.portionType,
                categoryUuid: item.categoryUuid,
                price: variant.price,
                label: item.variants.length > 1 ? `${item.name} (${portionLabel(variant.portionType)})` : item.name,
            })),
        )
}

// Categories, just for filtering the item picker - there are no inputs for
// it, so derive them from the menu items themselves instead of a separate fetch.
function buildCategoryOptions(items: MenuItem[]): { uuid: string; name: string }[] {
    const seen = new Map<string, string>()
    for (const item of items) {
        if (item.active && !seen.has(item.categoryUuid)) seen.set(item.categoryUuid, item.categoryName)
    }
    return Array.from(seen, ([uuid, name]) => ({ uuid, name }))
}

type CartLine = {
    kind: "item" | "combo"
    refUuid: string
    label: string
    unitPrice: number
    quantity: number
}

const TITLE_OPTIONS = ["Mr", "Mrs", "Ms", "Dr"]

// A walk-in order's phone must be a Sri Lankan mobile number - the customer
// types just the local part, the leading +94 is added on submit (see
// PhoneNumberUtil.E164_PATTERN on the backend).
const LOCAL_PHONE_PATTERN = /^7[01245678]\d{7}$/

type CustomerSuggestion = {
    uuid: string
    title: string
    firstName: string
    lastName: string
    phone: string
}

// The backend stores phone as full E.164 (+94...), but this form only ever
// works with the local digits - same convention as customerPhone below.
type CustomerSearchResult = Omit<CustomerSuggestion, "lastName"> & { lastName: string | null }

// Last name is optional, so an empty one becomes "" to keep the input happy.
function toCustomerSuggestion(customer: CustomerSearchResult): CustomerSuggestion {
    return { ...customer, lastName: customer.lastName ?? "", phone: customer.phone.replace(/^\+94/, "") }
}

// The customer form, item/combo picker and cart for a new walk-in order
// (see PRD 5.2). Always a Pickup order - the backend hardcodes that for
// walk-ins, since a customer at the counter was never going to be delivered to.
function NewOrderForm({ onOrderPlaced }: { onOrderPlaced: (order: Order) => void }) {
    const [menuItems, setMenuItems] = useState<MenuItem[]>([])
    const [comboOffers, setComboOffers] = useState<ComboOffer[]>([])

    useEffect(() => {
        api.get<MenuItem[]>("/api/backoffice/menu-items")
            .then((res) => setMenuItems(res.data))
            .catch(() => toast.error("Failed to load menu items."))
        api.get<ComboOffer[]>("/api/backoffice/combo-offers")
            .then((res) => setComboOffers(res.data))
            .catch(() => toast.error("Failed to load combo offers."))
    }, [])

    const variantOptions = buildVariantOptions(menuItems)
    const categoryOptions = buildCategoryOptions(menuItems)
    const activeComboOffers = comboOffers.filter((combo) => combo.active)

    const [customerTitle, setCustomerTitle] = useState(TITLE_OPTIONS[0])
    const [customerFirstName, setCustomerFirstName] = useState("")
    const [customerLastName, setCustomerLastName] = useState("")
    const [customerPhone, setCustomerPhone] = useState("")
    const [customerSuggestions, setCustomerSuggestions] = useState<CustomerSuggestion[]>([])
    const [customerPhoneQuery, setCustomerPhoneQuery] = useState("")
    const requestedCustomerPhoneQuery = useRef(customerPhoneQuery)

    // Debounce the phone search so we don't hit the backend on every keystroke.
    useEffect(() => {
        const timeout = setTimeout(() => {
            setCustomerPhoneQuery(customerPhone)
            if (customerPhone.length < 3) setCustomerSuggestions([])
        }, 400)
        return () => clearTimeout(timeout)
    }, [customerPhone])

    useEffect(() => {
        requestedCustomerPhoneQuery.current = customerPhoneQuery
        // Too few digits to be a useful match - every number contains these.
        if (customerPhoneQuery.length < 3) return
        api.get<CustomerSearchResult[]>("/api/backoffice/customers/search", { params: { phone: customerPhoneQuery } })
            .then((res) => {
                if (requestedCustomerPhoneQuery.current === customerPhoneQuery) {
                    setCustomerSuggestions(res.data.map(toCustomerSuggestion))
                }
            })
            .catch(() => {})
    }, [customerPhoneQuery])

    const [cart, setCart] = useState<CartLine[]>([])
    const [itemCategoryFilter, setItemCategoryFilter] = useState("all")
    const [pickerVariantUuid, setPickerVariantUuid] = useState("")
    const [pickerComboUuid, setPickerComboUuid] = useState("")
    const [formError, setFormError] = useState<string | null>(null)
    const [isPlacing, setIsPlacing] = useState(false)

    function addLine(kind: "item" | "combo", refUuid: string, label: string, unitPrice: number) {
        setCart((lines) => {
            const existing = lines.find((line) => line.kind === kind && line.refUuid === refUuid)
            if (existing) {
                return lines.map((line) => (line === existing ? { ...line, quantity: line.quantity + 1 } : line))
            }
            return [...lines, { kind, refUuid, label, unitPrice, quantity: 1 }]
        })
    }

    function setLineQuantity(kind: "item" | "combo", refUuid: string, quantity: number) {
        setCart((lines) => lines.map((line) => (line.kind === kind && line.refUuid === refUuid ? { ...line, quantity } : line)))
    }

    function removeLine(kind: "item" | "combo", refUuid: string) {
        setCart((lines) => lines.filter((line) => !(line.kind === kind && line.refUuid === refUuid)))
    }

    function handleAddItem() {
        const option = variantOptions.find((o) => o.variantUuid === pickerVariantUuid)
        if (!option) return
        addLine("item", option.variantUuid, option.label, option.price)
        setPickerVariantUuid("")
    }

    function handleAddCombo() {
        const combo = activeComboOffers.find((c) => c.uuid === pickerComboUuid)
        if (!combo) return
        addLine("combo", combo.uuid, combo.name, combo.price)
        setPickerComboUuid("")
    }

    function resetForm() {
        setCustomerTitle(TITLE_OPTIONS[0])
        setCustomerFirstName("")
        setCustomerLastName("")
        setCustomerPhone("")
        setCustomerSuggestions([])
        setCustomerPhoneQuery("")
        setCart([])
        setItemCategoryFilter("all")
        setPickerVariantUuid("")
        setPickerComboUuid("")
        setFormError(null)
    }

    async function handlePlaceOrder() {
        setFormError(null)
        if (!customerFirstName.trim()) {
            setFormError("Enter the customer's first name.")
            return
        }
        if (!LOCAL_PHONE_PATTERN.test(customerPhone)) {
            setFormError("Enter a valid mobile number, e.g. 771234567.")
            return
        }
        if (cart.length === 0) {
            setFormError("Add at least one item or combo offer.")
            return
        }

        setIsPlacing(true)
        try {
            const res = await api.post<Order>("/api/backoffice/orders/walk-in", {
                customerTitle,
                customerFirstName: customerFirstName.trim(),
                customerLastName: customerLastName.trim() || null,
                customerPhone: `+94${customerPhone}`,
                items: cart.filter((line) => line.kind === "item").map((line) => ({ menuItemVariantUuid: line.refUuid, quantity: line.quantity })),
                comboOffers: cart.filter((line) => line.kind === "combo").map((line) => ({ comboOfferUuid: line.refUuid, quantity: line.quantity })),
            })
            toast.success(`Order #${res.data.orderNumber} placed.`)
            onOrderPlaced(res.data)
            resetForm()
        } catch (err) {
            setFormError(errorMessage(err, "Failed to place the order. Please try again."))
        } finally {
            setIsPlacing(false)
        }
    }

    const pickableVariants = variantOptions
        .filter((o) => !cart.some((line) => line.kind === "item" && line.refUuid === o.variantUuid))
        .filter((o) => itemCategoryFilter === "all" || o.categoryUuid === itemCategoryFilter)

    const pickableCombos = activeComboOffers.filter((combo) => !cart.some((line) => line.kind === "combo" && line.refUuid === combo.uuid))

    function handleCategoryChange(value: string) {
        setItemCategoryFilter(value)
        setPickerVariantUuid("") // the previously picked item may not be in this category
    }

    const cartTotal = cart.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0)

    return (
        <div className="space-y-4">
            <Card>
                <CardContent className="space-y-4">
                    <div className="grid gap-4 lg:grid-cols-[13rem_6rem_1fr_1fr]">
                        <div className="space-y-2">
                            <Label htmlFor="customer-phone">Phone</Label>
                            <Combobox
                                items={customerSuggestions}
                                itemToStringLabel={(customer: CustomerSuggestion) => customer.phone}
                                isItemEqualToValue={(a: CustomerSuggestion, b: CustomerSuggestion) => a.uuid === b.uuid}
                                filter={null}
                                inputValue={customerPhone}
                                onInputValueChange={(next: string, { reason }: { reason: string }) => {
                                    // Ignore the library's own reverts (closing the popup on blur/Escape
                                    // clears back to "") - only react to the customer actually typing.
                                    if (reason !== "input-change") return
                                    const digits = next.replace(/\D/g, "").slice(0, 9)
                                    setCustomerPhone(digits)
                                }}
                                value={null}
                                onValueChange={(customer: CustomerSuggestion | null) => {
                                    if (!customer) return
                                    setCustomerTitle(customer.title)
                                    setCustomerFirstName(customer.firstName)
                                    setCustomerLastName(customer.lastName)
                                    setCustomerPhone(customer.phone)
                                }}
                            >
                                <ComboboxInput id="customer-phone" startAddon="+94" placeholder="771234567" disabled={isPlacing} />
                                <ComboboxContent>
                                    <ComboboxEmpty>No matching customers.</ComboboxEmpty>
                                    <ComboboxList>
                                        {(customer: CustomerSuggestion) => (
                                            <ComboboxItem key={customer.uuid} value={customer}>
                                                {customer.firstName} · +94{customer.phone}
                                            </ComboboxItem>
                                        )}
                                    </ComboboxList>
                                </ComboboxContent>
                            </Combobox>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="customer-title">Title</Label>
                            <Select value={customerTitle} onValueChange={setCustomerTitle}>
                                <SelectTrigger id="customer-title" className="w-full">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {TITLE_OPTIONS.map((title) => (
                                        <SelectItem key={title} value={title}>
                                            {title}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="customer-first-name">First name</Label>
                            <Input
                                id="customer-first-name"
                                value={customerFirstName}
                                onChange={(e) => setCustomerFirstName(e.target.value)}
                                disabled={isPlacing}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="customer-last-name">Last name</Label>
                            <Input
                                id="customer-last-name"
                                value={customerLastName}
                                onChange={(e) => setCustomerLastName(e.target.value)}
                                disabled={isPlacing}
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardContent>
                    <Tabs defaultValue="items">
                        <TabsList>
                            <TabsTrigger value="items">Items</TabsTrigger>
                            <TabsTrigger value="combos">Combo Offers</TabsTrigger>
                        </TabsList>
                        <TabsContent value="items" className="flex flex-col gap-2 pt-4 sm:flex-row sm:items-center">
                            <Select value={itemCategoryFilter} onValueChange={handleCategoryChange}>
                                <SelectTrigger className="w-full shrink-0 sm:w-36">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All categories</SelectItem>
                                    {categoryOptions.map((category) => (
                                        <SelectItem key={category.uuid} value={category.uuid}>
                                            {category.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Select value={pickerVariantUuid} onValueChange={setPickerVariantUuid}>
                                <SelectTrigger className="w-full min-w-0 sm:flex-1">
                                    <SelectValue placeholder="Choose an item..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {pickableVariants.map((option) => (
                                        <SelectItem key={option.variantUuid} value={option.variantUuid}>
                                            {option.label} - {option.price.toFixed(2)}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Button type="button" variant="outline" disabled={!pickerVariantUuid} onClick={handleAddItem} className="w-full sm:w-auto">
                                <Plus className="size-4" />
                                Add
                            </Button>
                        </TabsContent>
                        <TabsContent value="combos" className="flex flex-col gap-2 pt-4 sm:flex-row sm:items-center">
                            <Select value={pickerComboUuid} onValueChange={setPickerComboUuid}>
                                <SelectTrigger className="w-full min-w-0 sm:flex-1">
                                    <SelectValue placeholder="Choose a combo offer..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {pickableCombos.map((combo) => (
                                        <SelectItem key={combo.uuid} value={combo.uuid}>
                                            {combo.name} - {combo.price.toFixed(2)}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Button type="button" variant="outline" disabled={!pickerComboUuid} onClick={handleAddCombo} className="w-full sm:w-auto">
                                <Plus className="size-4" />
                                Add
                            </Button>
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>

            <Card>
                <CardContent>
                    <p className="font-medium">Cart</p>
                    {cart.length === 0 ? (
                        <p className="text-muted-foreground text-sm">No items added yet.</p>
                    ) : (
                        <ul className="divide-y">
                            {cart.map((line) => (
                                <li key={`${line.kind}-${line.refUuid}`} className="flex flex-wrap items-center gap-2 py-2">
                                    <span className="min-w-0 flex-1 truncate text-sm">{line.label}</span>
                                    <span className="text-muted-foreground text-sm">{line.unitPrice.toFixed(2)} each</span>
                                    <Input
                                        type="number"
                                        min={1}
                                        value={line.quantity}
                                        onChange={(e) => setLineQuantity(line.kind, line.refUuid, Math.max(1, Number(e.target.value)))}
                                        disabled={isPlacing}
                                        className="w-16"
                                    />
                                    <span className="w-20 text-right text-sm font-medium">{(line.unitPrice * line.quantity).toFixed(2)}</span>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon-sm"
                                        aria-label="Remove"
                                        disabled={isPlacing}
                                        onClick={() => removeLine(line.kind, line.refUuid)}
                                    >
                                        <Trash2 className="size-4" />
                                    </Button>
                                </li>
                            ))}
                        </ul>
                    )}
                </CardContent>
            </Card>

            {formError && <p className="text-destructive text-sm">{formError}</p>}

            <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-lg font-semibold">Total {cartTotal.toFixed(2)}</p>
                <div className="flex gap-2">
                    <Button type="button" variant="outline" disabled={isPlacing} onClick={resetForm}>
                        Cancel
                    </Button>
                    <Button type="button" disabled={isPlacing} onClick={handlePlaceOrder}>
                        {isPlacing && <Loader2 className="size-4 animate-spin" />}
                        Place order
                    </Button>
                </div>
            </div>
        </div>
    )
}

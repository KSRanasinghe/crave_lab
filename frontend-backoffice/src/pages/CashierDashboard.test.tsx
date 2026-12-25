import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, expect, test, vi } from "vitest"
import { api } from "@/lib/api"
import { AuthContext } from "@/context/auth-context"
import CashierDashboard from "./CashierDashboard"

const live = vi.hoisted(() => ({ reloads: new Set<() => void>() }))

vi.mock("@/lib/api", () => ({ api: { get: vi.fn(), patch: vi.fn(), post: vi.fn() } }))
vi.mock("@/hooks/use-order-updates", async () => {
    const { useEffect } = await import("react")
    return {
        useOrderUpdates: (reload: () => void) =>
            useEffect(() => {
                live.reloads.add(reload)
                return () => void live.reloads.delete(reload)
            }),
    }
})

type Params = { unpaidOnly?: boolean; status?: string[]; page?: number }

const order = (orderNumber: number, status = "PENDING", paymentStatus = "SUCCEEDED") => ({
    uuid: `order-${orderNumber}`,
    orderNumber,
    status,
    paymentStatus,
    customerName: `Customer ${orderNumber}`,
    customerPhone: "+94771234567",
    orderType: "PICKUP",
    items: [],
    comboOffers: [],
    totalAmount: 100,
    createdAt: `2026-12-25T06:00:${String(orderNumber).padStart(2, "0")}Z`,
})

const pageOf = (entries: unknown[], page = 0, totalPages = 1) => ({ entries, page, totalPages, totalElements: entries.length })

// The order list answers with whatever the test puts here.
let orders: (params: Params) => unknown

beforeEach(() => {
    orders = () => pageOf([])
    vi.mocked(api.get).mockImplementation((async (url: string, config?: { params: Params }) => ({
        data: url.endsWith("/orders") ? orders(config!.params) : [],
    })) as never)
})

const signal = () => act(async () => live.reloads.forEach((reload) => reload()))

function openCashier() {
    render(
        <AuthContext.Provider value={{ auth: null, login: vi.fn(), logout: vi.fn() }}>
            <CashierDashboard />
        </AuthContext.Provider>,
    )
}

test("needs payment asks for unpaid orders and keeps the oldest first", async () => {
    orders = (params) => pageOf(params.unpaidOnly ? [order(1, "PENDING", "PENDING"), order(4, "PENDING", "PENDING")] : [])
    openCashier()

    await screen.findByText("Customer 1")
    expect(screen.getAllByText(/^#\d+$/).map((cell) => cell.textContent)).toEqual(["#1", "#4"])
})

test("the running order follows Kitchen without a page refresh", async () => {
    orders = (params) => pageOf(params.unpaidOnly ? [] : [order(5)])
    openCashier()
    expect(await screen.findByText("Pending")).toBeInTheDocument()

    orders = (params) => pageOf(params.unpaidOnly ? [] : [order(5, "COMPLETED")])
    await signal()

    expect(screen.getByRole("button", { name: "Ready for pickup" })).toBeInTheDocument()
})

test("the orders tab updates, and leaves a page that became empty", async () => {
    orders = ({ page = 0 }) => pageOf([order(page === 0 ? 9 : 2)], page, 2)
    openCashier()
    await userEvent.click(screen.getByRole("tab", { name: "Orders" }))
    await userEvent.click(await screen.findByRole("button", { name: "Next" }))
    expect(await screen.findByText("#2")).toBeInTheDocument()

    orders = ({ page = 0 }) => pageOf(page === 0 ? [order(10)] : [], page, 1)
    await signal()

    expect(await screen.findByText("#10")).toBeInTheDocument()
})

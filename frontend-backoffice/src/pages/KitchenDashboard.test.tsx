import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, expect, test, vi } from "vitest"
import { api } from "@/lib/api"
import { AuthContext } from "@/context/auth-context"
import KitchenDashboard from "./KitchenDashboard"

const live = vi.hoisted(() => ({ signal: () => {} }))

vi.mock("@/lib/api", () => ({ api: { get: vi.fn(), patch: vi.fn() } }))
vi.mock("@/hooks/use-order-updates", () => ({
    useOrderUpdates: (reload: () => void) => {
        live.signal = reload
    },
}))

const order = (orderNumber: number, status = "PENDING") => ({
    uuid: `order-${orderNumber}`,
    orderNumber,
    status,
    customerName: "Mr Test",
    orderType: "PICKUP",
    items: [],
    comboOffers: [],
    createdAt: "2026-12-25T06:00:00Z",
})

const finishedPage = (page: number, totalPages: number, orders: unknown[]) => ({ entries: orders, page, totalPages, totalElements: orders.length })

// Each url answers with whatever the test puts here.
let queue: () => Promise<unknown>
let finished: (page: number) => Promise<unknown>

beforeEach(() => {
    queue = async () => ({ data: [] })
    finished = async (page) => ({ data: finishedPage(page, 1, []) })
    vi.mocked(api.get).mockImplementation(((url: string, config?: { params: { page: number } }) =>
        url.endsWith("kitchen-queue") ? queue() : finished(config!.params.page)) as never)
})

const signal = () => act(async () => live.signal())

function openKitchen() {
    render(
        <AuthContext.Provider value={{ auth: null, login: vi.fn(), logout: vi.fn() }}>
            <KitchenDashboard />
        </AuthContext.Provider>,
    )
}

test("a new order appears without a page refresh", async () => {
    openKitchen()
    expect(await screen.findByText("No orders in the queue right now.")).toBeInTheDocument()

    queue = async () => ({ data: [order(12)] })
    await signal()

    expect(screen.getByText("Order #12")).toBeInTheDocument()
})

test("a slow older answer never replaces a newer one", async () => {
    openKitchen()
    await screen.findByText("No orders in the queue right now.")

    let answerLate: (answer: unknown) => void = () => {}
    queue = () => new Promise((resolve) => (answerLate = resolve))
    await signal()
    queue = async () => ({ data: [order(13)] })
    await signal()
    await act(async () => answerLate({ data: [] }))

    expect(screen.getByText("Order #13")).toBeInTheDocument()
})

test("the finished list asks for today's orders that are not pending or preparing", async () => {
    openKitchen()
    await userEvent.click(screen.getByRole("tab", { name: "Finished" }))
    await screen.findByText("Placed")

    const params = vi.mocked(api.get).mock.lastCall?.[1]?.params as { status: string[]; todayOnly: boolean }
    expect(params.todayOnly).toBe(true)
    expect([...params.status].sort()).toEqual(["COMPLETED", "DELIVERED", "OUT_FOR_DELIVERY", "PICKED_UP", "READY_FOR_PICKUP"])
})

test("the finished list updates, and leaves a page that became empty", async () => {
    finished = async (page) => ({ data: finishedPage(page, 2, [order(page === 0 ? 1 : 2, "COMPLETED")]) })
    openKitchen()
    await userEvent.click(screen.getByRole("tab", { name: "Finished" }))
    await userEvent.click(await screen.findByRole("button", { name: "Next" }))
    expect(await screen.findByText("#2")).toBeInTheDocument()

    finished = async (page) => ({ data: finishedPage(page, 1, page === 0 ? [order(3, "COMPLETED")] : []) })
    await signal()

    expect(await screen.findByText("#3")).toBeInTheDocument()
    expect(screen.queryByText("#2")).not.toBeInTheDocument()
})

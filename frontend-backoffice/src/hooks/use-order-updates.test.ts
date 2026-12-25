import { act, renderHook } from "@testing-library/react"
import type { StompConfig } from "@stomp/stompjs"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { getFreshAccessToken } from "@/lib/api"
import { useOrderUpdates } from "./use-order-updates"

type FakeClient = StompConfig & { activate: () => void; deactivate: () => void; subscribe: (to: string, onSignal: () => void) => void }

const socket = vi.hoisted(() => ({ client: null as unknown, signal: () => {}, destination: "", active: false }))

vi.mock("@/lib/api", () => ({ getFreshAccessToken: vi.fn() }))
vi.mock("@stomp/stompjs", () => ({
    TickerStrategy: { Worker: "worker" },
    Client: class {
        constructor(config: StompConfig) {
            Object.assign(this, config)
            socket.client = this
        }
        activate() {
            socket.active = true
        }
        deactivate() {
            socket.active = false
        }
        subscribe(destination: string, onSignal: () => void) {
            socket.destination = destination
            socket.signal = onSignal
        }
    },
}))

const client = () => socket.client as FakeClient
const connect = () => act(() => client().onConnect?.({} as never))

beforeEach(() => {
    vi.stubEnv("VITE_API_BASE_URL", "http://localhost:8080")
    vi.useFakeTimers()
})
afterEach(() => vi.useRealTimers())

test("reloads on connect and on every signal", () => {
    const reload = vi.fn()
    renderHook(() => useOrderUpdates(reload))
    expect(socket.active).toBe(true)
    expect(reload).not.toHaveBeenCalled()

    connect()
    expect(socket.destination).toBe("/topic/staff/orders")
    expect(reload).toHaveBeenCalledTimes(1)

    act(() => socket.signal())
    expect(reload).toHaveBeenCalledTimes(2)
})

test("reloads every minute even when it never connects", () => {
    const reload = vi.fn()
    renderHook(() => useOrderUpdates(reload))

    act(() => void vi.advanceTimersByTime(60_000))

    expect(reload).toHaveBeenCalledTimes(1)
})

test("always calls the newest reload", () => {
    const first = vi.fn()
    const second = vi.fn()
    const { rerender } = renderHook(({ reload }) => useOrderUpdates(reload), { initialProps: { reload: first } })
    rerender({ reload: second })

    connect()

    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
})

test("sends a fresh login token on every connect", async () => {
    renderHook(() => useOrderUpdates(vi.fn()))

    vi.mocked(getFreshAccessToken).mockResolvedValueOnce("one")
    await client().beforeConnect?.({} as never)
    expect(client().connectHeaders).toEqual({ Authorization: "Bearer one" })

    vi.mocked(getFreshAccessToken).mockResolvedValueOnce("two")
    await client().beforeConnect?.({} as never)
    expect(client().connectHeaders).toEqual({ Authorization: "Bearer two" })
})

test("a failed token refresh does not stop later tries", async () => {
    renderHook(() => useOrderUpdates(vi.fn()))
    vi.mocked(getFreshAccessToken).mockRejectedValueOnce(new Error("backend is down"))

    await expect(client().beforeConnect?.({} as never)).resolves.toBeUndefined()
    expect(client().connectHeaders).toEqual({})
})

test("stops when the screen closes", () => {
    const reload = vi.fn()
    const { unmount } = renderHook(() => useOrderUpdates(reload))

    unmount()
    vi.advanceTimersByTime(120_000)

    expect(socket.active).toBe(false)
    expect(reload).not.toHaveBeenCalled()
})

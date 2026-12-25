import { useEffect, useEffectEvent } from "react"
import { Client, TickerStrategy } from "@stomp/stompjs"
import { getFreshAccessToken } from "@/lib/api"

const RECONNECT_MS = 5_000
const BACKUP_REFRESH_MS = 60_000

// Calls reload whenever an order is placed, paid or changes status.
export function useOrderUpdates(reload: () => void) {
    const onChange = useEffectEvent(reload)

    useEffect(() => {
        const client = new Client({
            brokerURL: `${import.meta.env.VITE_API_BASE_URL.replace(/^http/, "ws")}/ws`,
            reconnectDelay: RECONNECT_MS,
            // Keeps the connection alive while the tab is in the background.
            heartbeatStrategy: TickerStrategy.Worker,
            beforeConnect: async () => {
                // Without a token the backend refuses, and the client tries again later.
                const token = await getFreshAccessToken().catch(() => null)
                client.connectHeaders = token ? { Authorization: `Bearer ${token}` } : {}
            },
            onConnect: () => {
                client.subscribe("/topic/staff/orders", () => onChange())
                // Catch up on anything missed while not connected.
                onChange()
            },
        })
        client.activate()

        // Backup, in case the connection is down.
        const interval = setInterval(() => onChange(), BACKUP_REFRESH_MS)

        return () => {
            clearInterval(interval)
            client.deactivate()
        }
    }, [])
}

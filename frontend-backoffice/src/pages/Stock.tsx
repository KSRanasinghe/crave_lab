import { useEffect, useState } from "react"
import { isAxiosError } from "axios"
import toast from "react-hot-toast"
import { api } from "@/lib/api"
import type { MenuItem } from "@/types/menu"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

function errorMessage(err: unknown, fallback: string) {
    return (isAxiosError(err) ? err.response?.data?.message : null) ?? fallback
}

// Kitchen marking items in/out of stock (see PRD 5.3). Deactivated items are
// hidden - they're not being sold, so there's nothing to toggle.
export default function Stock() {
    const [items, setItems] = useState<MenuItem[] | null>(null)
    const [togglingUuid, setTogglingUuid] = useState<string | null>(null)

    function loadItems() {
        api.get<MenuItem[]>("/api/backoffice/menu-items")
            .then((res) => setItems(res.data.filter((item) => item.active)))
            .catch((err) => toast.error(errorMessage(err, "Failed to load menu items.")))
    }

    useEffect(loadItems, [])

    async function toggleStock(item: MenuItem) {
        const action = item.inStock ? "out-of-stock" : "back-in-stock"
        setTogglingUuid(item.uuid)
        try {
            await api.patch(`/api/backoffice/menu-items/${item.uuid}/${action}`)
            // Flip just this one item instead of re-fetching the whole list -
            // keeps every other item in the same position it was already in.
            setItems((current) => current && current.map((i) => (i.uuid === item.uuid ? { ...i, inStock: !i.inStock } : i)))
        } catch (err) {
            toast.error(errorMessage(err, "Failed to update the item."))
        } finally {
            setTogglingUuid(null)
        }
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-semibold">Stock</h1>
                <p className="text-muted-foreground mt-1">Mark items out of stock when the kitchen runs out.</p>
            </div>

            {items === null && (
                <div className="space-y-3">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <Skeleton key={i} className="h-20 w-full rounded-lg" />
                    ))}
                </div>
            )}

            <div className="space-y-3">
                {items?.map((item) => (
                    <Card key={item.uuid}>
                        <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <p className="font-medium">{item.name}</p>
                                <p className="text-muted-foreground text-sm">{item.categoryName}</p>
                            </div>

                            <div className="flex items-center gap-3">
                                <Badge variant={item.inStock ? "default" : "destructive"}>
                                    {item.inStock ? "In stock" : "Out of stock"}
                                </Badge>
                                <Button
                                    variant="outline"
                                    disabled={togglingUuid === item.uuid}
                                    onClick={() => toggleStock(item)}
                                >
                                    {item.inStock ? "Mark Out of Stock" : "Mark Back in Stock"}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    )
}

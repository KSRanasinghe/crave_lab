import { useEffect, useState, type SubmitEvent } from "react"
import { isAxiosError } from "axios"
import toast from "react-hot-toast"
import { Loader2 } from "lucide-react"
import { api } from "@/lib/api"
import type { RestaurantSettings, UpdateRestaurantSettingsRequest } from "@/types/restaurant-settings"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"

function errorMessage(err: unknown, fallback: string) {
    return (isAxiosError(err) ? err.response?.data?.message : null) ?? fallback
}

// A time input only understands "HH:mm" - the backend sends/accepts
// "HH:mm:ss", so strip/restore the seconds at the edges of this component.
function toTimeInputValue(time: string | null) {
    return time ? time.slice(0, 5) : ""
}

export default function SettingsPage() {
    const [settings, setSettings] = useState<RestaurantSettings | null>(null)
    const [deliveryFee, setDeliveryFee] = useState("")
    const [minDeliveryOrderValue, setMinDeliveryOrderValue] = useState("")
    const [openTime, setOpenTime] = useState("")
    const [closeTime, setCloseTime] = useState("")
    const [isSaving, setIsSaving] = useState(false)

    useEffect(() => {
        api
            .get<RestaurantSettings>("/api/backoffice/settings")
            .then(({ data }) => {
                setSettings(data)
                setDeliveryFee(String(data.deliveryFee))
                setMinDeliveryOrderValue(String(data.minDeliveryOrderValue))
                setOpenTime(toTimeInputValue(data.openTime))
                setCloseTime(toTimeInputValue(data.closeTime))
            })
            .catch((err) => toast.error(errorMessage(err, "Failed to load settings.")))
    }, [])

    async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault()

        // "HH:mm" strings compare correctly as plain strings.
        if (openTime && closeTime && closeTime <= openTime) {
            toast.error("Closing time must be after opening time.")
            return
        }

        setIsSaving(true)
        try {
            const request: UpdateRestaurantSettingsRequest = {
                deliveryFee: Number(deliveryFee),
                minDeliveryOrderValue: Number(minDeliveryOrderValue),
                openTime: openTime || null,
                closeTime: closeTime || null,
            }
            const { data } = await api.put<RestaurantSettings>("/api/backoffice/settings", request)
            setSettings(data)
            toast.success("Settings saved.")
        } catch (err) {
            toast.error(errorMessage(err, "Something went wrong. Please try again."))
        } finally {
            setIsSaving(false)
        }
    }

    if (settings === null) {
        return (
            <div className="max-w-lg space-y-6">
                <div>
                    <h1 className="text-2xl font-semibold">Settings</h1>
                    <p className="text-muted-foreground mt-1">Restaurant-wide hours and ordering rules.</p>
                </div>
                <Skeleton className="h-80 w-full" />
            </div>
        )
    }

    return (
        <div className="max-w-lg space-y-6">
            <div>
                <h1 className="text-2xl font-semibold">Settings</h1>
                <p className="text-muted-foreground mt-1">Restaurant-wide hours and ordering rules.</p>
            </div>

            <form onSubmit={handleSubmit}>
                <Card>
                    <CardHeader>
                        <CardTitle>Restaurant settings</CardTitle>
                        <CardDescription>
                            Last updated {new Date(settings.updatedAt).toLocaleString()}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="open-time">Opens at</Label>
                                <Input
                                    id="open-time"
                                    type="time"
                                    value={openTime}
                                    onChange={(e) => setOpenTime(e.target.value)}
                                    disabled={isSaving}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="close-time">Closes at</Label>
                                <Input
                                    id="close-time"
                                    type="time"
                                    value={closeTime}
                                    onChange={(e) => setCloseTime(e.target.value)}
                                    disabled={isSaving}
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="delivery-fee">Delivery fee</Label>
                            <Input
                                id="delivery-fee"
                                type="number"
                                inputMode="decimal"
                                min={0}
                                step="0.01"
                                value={deliveryFee}
                                onChange={(e) => setDeliveryFee(e.target.value)}
                                disabled={isSaving}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="min-order-value">Minimum delivery order value</Label>
                            <Input
                                id="min-order-value"
                                type="number"
                                inputMode="decimal"
                                min={0}
                                step="0.01"
                                value={minDeliveryOrderValue}
                                onChange={(e) => setMinDeliveryOrderValue(e.target.value)}
                                disabled={isSaving}
                                required
                            />
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Button type="submit" disabled={isSaving}>
                            {isSaving && <Loader2 className="size-4 animate-spin" />}
                            Save changes
                        </Button>
                    </CardFooter>
                </Card>
            </form>
        </div>
    )
}

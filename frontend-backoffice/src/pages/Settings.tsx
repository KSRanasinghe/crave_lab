import { useEffect, useState, type SubmitEvent } from "react"
import { isAxiosError } from "axios"
import toast from "react-hot-toast"
import { Loader2 } from "lucide-react"
import { api } from "@/lib/api"
import { useAuth } from "@/context/auth-context"
import type { UpdateOwnCredentialsRequest } from "@/types/backoffice-user"
import type { RestaurantSettings, UpdateRestaurantSettingsRequest } from "@/types/restaurant-settings"
import LoadError from "@/components/LoadError"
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
    const [loadFailed, setLoadFailed] = useState(false)

    function loadSettings() {
        return api.get<RestaurantSettings>("/api/backoffice/settings").then(({ data }) => {
            setSettings(data)
            setDeliveryFee(String(data.deliveryFee))
            setMinDeliveryOrderValue(String(data.minDeliveryOrderValue))
            setOpenTime(toTimeInputValue(data.openTime))
            setCloseTime(toTimeInputValue(data.closeTime))
        })
    }

    useEffect(() => {
        loadSettings().catch(() => setLoadFailed(true))
    }, [])

    function retryLoad() {
        setLoadFailed(false)
        loadSettings().catch(() => setLoadFailed(true))
    }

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
            <div className="max-w-5xl space-y-6">
                <div>
                    <h1 className="text-2xl font-semibold">Settings</h1>
                    <p className="text-muted-foreground mt-1">Restaurant hours, ordering rules and your account.</p>
                </div>
                <div className="grid items-start gap-6 lg:grid-cols-2">
                    {loadFailed ? (
                        <LoadError message="Couldn't load the restaurant settings." onRetry={retryLoad} />
                    ) : (
                        <Skeleton className="h-80 w-full" />
                    )}
                    <MyAccountCard />
                </div>
            </div>
        )
    }

    return (
        <div className="max-w-5xl space-y-6">
            <div>
                <h1 className="text-2xl font-semibold">Settings</h1>
                <p className="text-muted-foreground mt-1">Restaurant hours, ordering rules and your account.</p>
            </div>

            <div className="grid items-start gap-6 lg:grid-cols-2">
                <form onSubmit={handleSubmit}>
                    <Card>
                        <CardHeader>
                            <CardTitle>Restaurant settings</CardTitle>
                            <CardDescription>
                                Last updated {new Date(settings.updatedAt).toLocaleString()}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid gap-3 sm:grid-cols-2 sm:items-end sm:gap-4">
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
                            <div className="grid gap-3 sm:grid-cols-2 sm:items-end sm:gap-4">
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
                                    <Label htmlFor="min-order-value">Min. delivery order value</Label>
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
                <MyAccountCard />
            </div>
        </div>
    )
}

// Super Admin changes their own username and password here.
function MyAccountCard() {
    const { auth, logout } = useAuth()
    const [username, setUsername] = useState(auth?.username ?? "")
    const [currentPassword, setCurrentPassword] = useState("")
    const [newPassword, setNewPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [isSaving, setIsSaving] = useState(false)

    async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault()

        if (newPassword !== confirmPassword) {
            toast.error("The new passwords don't match.")
            return
        }

        setIsSaving(true)
        try {
            const request: UpdateOwnCredentialsRequest = { currentPassword, newPassword, newUsername: username.trim() }
            await api.patch("/api/backoffice/users/me", request)
            toast.success("Password changed. Please log in again.")
            // The backend ended this session, so go back to the login page.
            logout()
        } catch (err) {
            toast.error(errorMessage(err, "Something went wrong. Please try again."))
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            <Card>
                <CardHeader>
                    <CardTitle>My account</CardTitle>
                    <CardDescription>After saving, you will be logged out on all your devices.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-3 sm:grid-cols-2 sm:items-end sm:gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="my-username">Username</Label>
                            <Input
                                id="my-username"
                                autoComplete="username"
                                value={username}
                                maxLength={50}
                                onChange={(e) => setUsername(e.target.value)}
                                disabled={isSaving}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="current-password">Current password</Label>
                            <Input
                                id="current-password"
                                type="password"
                                autoComplete="current-password"
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                disabled={isSaving}
                                required
                            />
                        </div>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2 sm:items-end sm:gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="new-password">New password</Label>
                            <Input
                                id="new-password"
                                type="password"
                                autoComplete="new-password"
                                minLength={6}
                                maxLength={72}
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                disabled={isSaving}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="confirm-password">Confirm password</Label>
                            <Input
                                id="confirm-password"
                                type="password"
                                autoComplete="new-password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                disabled={isSaving}
                                required
                            />
                        </div>
                    </div>
                    <p className="text-muted-foreground text-sm">At least 6 characters.</p>
                </CardContent>
                <CardFooter>
                    <Button type="submit" disabled={isSaving}>
                        {isSaving && <Loader2 className="size-4 animate-spin" />}
                        Save account
                    </Button>
                </CardFooter>
            </Card>
        </form>
    )
}

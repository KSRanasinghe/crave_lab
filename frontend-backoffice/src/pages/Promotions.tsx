import { useEffect, useState, type ChangeEvent, type SubmitEvent } from "react"
import { isAxiosError } from "axios"
import toast from "react-hot-toast"
import { Eye, EyeOff, Loader2, Pencil, Plus } from "lucide-react"
import { api } from "@/lib/api"
import type { Promotion, PromotionRequest } from "@/types/promotion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"

function errorMessage(err: unknown, fallback: string) {
    return (isAxiosError(err) ? err.response?.data?.message : null) ?? fallback
}

// endDate is a "YYYY-MM-DD" string (see PromotionResDto.endDate). Compared
// against local midnight so "today" always reads as the last day, not ended.
function daysLeft(endDate: string): number {
    const end = new Date(`${endDate}T00:00:00`)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return Math.ceil((end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
}

function daysLeftLabel(endDate: string): string {
    const days = daysLeft(endDate)
    if (days < 0) return "Ended"
    if (days === 0) return "Last day"
    return `${days} day${days === 1 ? "" : "s"} left`
}

type PromotionForm = {
    title: string
    description: string
    startDate: string
    endDate: string
    imageUrl: string
}

const EMPTY_FORM: PromotionForm = { title: "", description: "", startDate: "", endDate: "", imageUrl: "" }

// Super Admin screen for daily promotions (see PRD 5.1).
export default function Promotions() {
    const [promotions, setPromotions] = useState<Promotion[] | null>(null)

    function loadPromotions() {
        return api.get<Promotion[]>("/api/backoffice/promotions").then((res) => setPromotions(res.data))
    }

    useEffect(() => {
        loadPromotions().catch((err) => toast.error(errorMessage(err, "Failed to load promotions.")))
    }, [])

    const [dialogOpen, setDialogOpen] = useState(false)
    const [editingUuid, setEditingUuid] = useState<string | null>(null)
    const [form, setForm] = useState<PromotionForm>(EMPTY_FORM)
    const [isSaving, setIsSaving] = useState(false)
    const [isUploadingImage, setIsUploadingImage] = useState(false)
    const [formError, setFormError] = useState<string | null>(null)
    const [pendingUuid, setPendingUuid] = useState<string | null>(null)

    async function handleImageSelected(e: ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0]
        e.target.value = "" // allow picking the same file again later
        if (!file) return

        setIsUploadingImage(true)
        try {
            const body = new FormData()
            body.append("file", file)
            const res = await api.post<{ url: string }>("/api/backoffice/uploads/promotion-image", body)
            setForm((f) => ({ ...f, imageUrl: res.data.url }))
        } catch (err) {
            toast.error(errorMessage(err, "Failed to upload the image. Please try again."))
        } finally {
            setIsUploadingImage(false)
        }
    }

    function openCreate() {
        setEditingUuid(null)
        setForm(EMPTY_FORM)
        setFormError(null)
        setDialogOpen(true)
    }

    function openEdit(promotion: Promotion) {
        setEditingUuid(promotion.uuid)
        setForm({
            title: promotion.title,
            description: promotion.description ?? "",
            startDate: promotion.startDate,
            endDate: promotion.endDate,
            imageUrl: promotion.imageUrl ?? "",
        })
        setFormError(null)
        setDialogOpen(true)
    }

    async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault()
        setFormError(null)
        setIsSaving(true)
        const payload: PromotionRequest = {
            title: form.title,
            description: form.description || null,
            startDate: form.startDate,
            endDate: form.endDate,
            imageUrl: form.imageUrl || null,
        }
        try {
            if (editingUuid) {
                await api.put(`/api/backoffice/promotions/${editingUuid}`, payload)
            } else {
                await api.post("/api/backoffice/promotions", payload)
            }
        } catch (err) {
            setFormError(errorMessage(err, "Something went wrong. Please try again."))
            return
        } finally {
            setIsSaving(false)
        }

        toast.success(editingUuid ? `"${form.title}" updated.` : `"${form.title}" created.`)
        setDialogOpen(false)
        loadPromotions().catch(() => toast.error("Saved, but the list couldn't refresh. Reload the page to see it."))
    }

    async function handleToggleActive(promotion: Promotion) {
        setPendingUuid(promotion.uuid)
        try {
            await api.patch(`/api/backoffice/promotions/${promotion.uuid}/${promotion.active ? "deactivate" : "reactivate"}`)
        } catch (err) {
            toast.error(errorMessage(err, "Something went wrong. Please try again."))
            return
        } finally {
            setPendingUuid(null)
        }

        toast.success(`"${promotion.title}" ${promotion.active ? "deactivated" : "reactivated"}.`)
        loadPromotions().catch(() => toast.error("Updated, but the list couldn't refresh. Reload the page to see it."))
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold">Promotions</h1>
                        <p className="text-muted-foreground mt-1">Manage daily promotions and offers.</p>
                    </div>
                    <Button onClick={openCreate} className="sm:self-start">
                        <Plus className="size-4" />
                        Add promotion
                    </Button>
                </div>

                {promotions === null && (
                    <div className="space-y-3 sm:hidden">
                        {Array.from({ length: 3 }).map((_, i) => (
                            <Skeleton key={i} className="h-24 w-full rounded-lg" />
                        ))}
                    </div>
                )}

                {promotions?.length === 0 && (
                    <p className="text-muted-foreground rounded-lg border p-6 text-center sm:hidden">No promotions yet.</p>
                )}

                {/* Mobile: one card per promotion, all details stacked - a 6-column table doesn't fit a phone. */}
                <div className="space-y-3 sm:hidden">
                    {promotions?.map((promotion) => {
                        const isPending = pendingUuid === promotion.uuid
                        return (
                            <Card key={promotion.uuid} size="sm">
                                <CardContent>
                                    <div className="flex items-start justify-between gap-2">
                                        <p className="font-medium">{promotion.title}</p>
                                        <Badge variant={promotion.active ? "default" : "outline"}>
                                            {promotion.active ? "Active" : "Inactive"}
                                        </Badge>
                                    </div>
                                    <p className="text-muted-foreground text-sm">
                                        {promotion.startDate} &rarr; {promotion.endDate}
                                    </p>
                                    <p className="text-sm">{daysLeftLabel(promotion.endDate)}</p>
                                    <div className="flex gap-2">
                                        <Button variant="outline" size="sm" className="flex-1" onClick={() => openEdit(promotion)}>
                                            <Pencil className="size-4" />
                                            Edit
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="flex-1"
                                            disabled={isPending}
                                            onClick={() => handleToggleActive(promotion)}
                                        >
                                            {promotion.active ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                            {promotion.active ? "Deactivate" : "Reactivate"}
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        )
                    })}
                </div>

                {/* Desktop/tablet: the full table. Its own scrollbar on narrower
                    tablets, so an overflowing table doesn't widen the whole page. */}
                <div className="hidden overflow-x-auto rounded-lg border sm:block">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Title</TableHead>
                                <TableHead>Start date</TableHead>
                                <TableHead>End date</TableHead>
                                <TableHead>Days left</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {promotions === null &&
                                Array.from({ length: 3 }).map((_, i) => (
                                    <TableRow key={i}>
                                        <TableCell colSpan={6}>
                                            <Skeleton className="h-5 w-full" />
                                        </TableCell>
                                    </TableRow>
                                ))}

                            {promotions?.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-muted-foreground text-center">
                                        No promotions yet.
                                    </TableCell>
                                </TableRow>
                            )}

                            {promotions?.map((promotion) => {
                                const isPending = pendingUuid === promotion.uuid
                                return (
                                    <TableRow key={promotion.uuid}>
                                        <TableCell className="font-medium">{promotion.title}</TableCell>
                                        <TableCell>{promotion.startDate}</TableCell>
                                        <TableCell>{promotion.endDate}</TableCell>
                                        <TableCell>{daysLeftLabel(promotion.endDate)}</TableCell>
                                        <TableCell>
                                            <Badge variant={promotion.active ? "default" : "outline"}>
                                                {promotion.active ? "Active" : "Inactive"}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex justify-end gap-2">
                                                <Button variant="outline" size="sm" onClick={() => openEdit(promotion)}>
                                                    <Pencil className="size-4" />
                                                    Edit
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    disabled={isPending}
                                                    onClick={() => handleToggleActive(promotion)}
                                                >
                                                    {promotion.active ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                                    {promotion.active ? "Deactivate" : "Reactivate"}
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                )
                            })}
                        </TableBody>
                    </Table>
                </div>

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editingUuid ? "Edit promotion" : "Add promotion"}</DialogTitle>
                        <DialogDescription>
                            {editingUuid ? "Update this promotion's details." : "Create a new daily promotion or offer."}
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                        <div className="space-y-2">
                            <Label htmlFor="promotion-title">Title</Label>
                            <Input
                                id="promotion-title"
                                autoFocus
                                value={form.title}
                                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                                disabled={isSaving}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="promotion-description">Description</Label>
                            <Input
                                id="promotion-description"
                                value={form.description}
                                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                                disabled={isSaving}
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="promotion-start">Start date</Label>
                                <Input
                                    id="promotion-start"
                                    type="date"
                                    value={form.startDate}
                                    onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
                                    disabled={isSaving}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="promotion-end">End date</Label>
                                <Input
                                    id="promotion-end"
                                    type="date"
                                    value={form.endDate}
                                    onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))}
                                    disabled={isSaving}
                                    required
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="promotion-image">Photo</Label>
                            {form.imageUrl && (
                                <img
                                    src={form.imageUrl}
                                    alt=""
                                    className="h-24 w-24 rounded-md border object-cover"
                                />
                            )}
                            <Input
                                id="promotion-image"
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={handleImageSelected}
                                disabled={isSaving || isUploadingImage}
                            />
                            {isUploadingImage && (
                                <p className="text-muted-foreground flex items-center gap-1.5 text-sm">
                                    <Loader2 className="size-3.5 animate-spin" />
                                    Uploading...
                                </p>
                            )}
                        </div>
                        {formError && <p className="text-destructive text-sm">{formError}</p>}
                        <DialogFooter>
                            <Button type="submit" disabled={isSaving || isUploadingImage}>
                                {isSaving && <Loader2 className="size-4 animate-spin" />}
                                {editingUuid ? "Save changes" : "Create promotion"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    )
}

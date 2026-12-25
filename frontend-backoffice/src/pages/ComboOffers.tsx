import { useEffect, useState, type ChangeEvent, type SubmitEvent } from "react"
import { isAxiosError } from "axios"
import toast from "react-hot-toast"
import { Eye, EyeOff, Image as ImageIcon, Loader2, Pencil, Plus, Trash2 } from "lucide-react"
import { api } from "@/lib/api"
import { parsePrice, PRICE_ERROR } from "@/lib/price"
import { isValidQuantity, QUANTITY_ERROR } from "@/lib/quantity"
import type { MenuItem, PortionType } from "@/types/menu"
import type { ComboOffer, ComboOfferItem, ComboOfferRequest } from "@/types/combo-offer"
import LoadError from "@/components/LoadError"
import QuantityInput from "@/components/QuantityInput"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"

function errorMessage(err: unknown, fallback: string) {
    return (isAxiosError(err) ? err.response?.data?.message : null) ?? fallback
}

function portionLabel(portionType: PortionType): string {
    return portionType === "NORMAL" ? "Normal" : "Large"
}

// A pickable menu item variant - a combo offer can't bundle anything
// deactivated (see ComboOfferService.buildItems), so only active items count.
type VariantOption = {
    variantUuid: string
    menuItemName: string
    portionType: PortionType
    categoryUuid: string
    label: string
}

function buildVariantOptions(items: MenuItem[]): VariantOption[] {
    return items
        .filter((item) => item.active && item.categoryActive !== false)
        .flatMap((item) =>
            item.variants.map((variant) => ({
                variantUuid: variant.uuid,
                menuItemName: item.name,
                portionType: variant.portionType,
                categoryUuid: item.categoryUuid,
                label: item.variants.length > 1 ? `${item.name} (${portionLabel(variant.portionType)})` : item.name,
            })),
        )
}

// Categories, just for filtering the item picker - there are no inputs for
// it, so derive them from the menu items themselves instead of a separate fetch.
function buildCategoryOptions(items: MenuItem[]): { uuid: string; name: string }[] {
    const seen = new Map<string, string>()
    for (const item of items) {
        if (item.active && item.categoryActive !== false && !seen.has(item.categoryUuid)) seen.set(item.categoryUuid, item.categoryName)
    }
    return Array.from(seen, ([uuid, name]) => ({ uuid, name }))
}

function ComboItemList({ items }: { items: ComboOfferItem[] }) {
    return (
        <ul className="space-y-0.5 text-sm">
            {items.map((item) => (
                <li key={item.menuItemVariantUuid}>
                    {item.quantity}x {item.menuItemName} ({portionLabel(item.portionType)})
                </li>
            ))}
        </ul>
    )
}

type ComboOfferForm = {
    name: string
    imageUrl: string
    price: string
    items: ComboOfferItem[]
}

const EMPTY_FORM: ComboOfferForm = { name: "", imageUrl: "", price: "", items: [] }

// Super Admin screen for combo offers - fixed-price bundles of menu item
// variants (see PRD 5.1).
export default function ComboOffers() {
    const [comboOffers, setComboOffers] = useState<ComboOffer[] | null>(null)
    const [menuItems, setMenuItems] = useState<MenuItem[]>([])
    const [loadFailed, setLoadFailed] = useState(false)

    function loadComboOffers() {
        return api.get<ComboOffer[]>("/api/backoffice/combo-offers").then((res) => setComboOffers(res.data))
    }

    function loadMenuItems() {
        return api.get<MenuItem[]>("/api/backoffice/menu-items").then((res) => setMenuItems(res.data))
    }

    useEffect(() => {
        Promise.all([loadComboOffers(), loadMenuItems()]).catch(() => setLoadFailed(true))
    }, [])

    function retryLoad() {
        setLoadFailed(false)
        Promise.all([loadComboOffers(), loadMenuItems()]).catch(() => setLoadFailed(true))
    }

    const variantOptions = buildVariantOptions(menuItems)
    const categoryOptions = buildCategoryOptions(menuItems)

    const [dialogOpen, setDialogOpen] = useState(false)
    const [editingUuid, setEditingUuid] = useState<string | null>(null)
    const [form, setForm] = useState<ComboOfferForm>(EMPTY_FORM)
    const [pickerCategoryFilter, setPickerCategoryFilter] = useState("all")
    const [pickerVariantUuid, setPickerVariantUuid] = useState("")
    const [isSaving, setIsSaving] = useState(false)
    const [isUploadingImage, setIsUploadingImage] = useState(false)
    const [formError, setFormError] = useState<string | null>(null)
    const [pendingUuid, setPendingUuid] = useState<string | null>(null)
    const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null)

    async function handleImageSelected(e: ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0]
        e.target.value = "" // allow picking the same file again later
        if (!file) return

        setIsUploadingImage(true)
        try {
            const body = new FormData()
            body.append("file", file)
            const res = await api.post<{ url: string }>("/api/backoffice/uploads/combo-offer-image", body)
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
        setPickerCategoryFilter("all")
        setPickerVariantUuid("")
        setFormError(null)
        setDialogOpen(true)
    }

    function openEdit(comboOffer: ComboOffer) {
        setEditingUuid(comboOffer.uuid)
        setForm({
            name: comboOffer.name,
            imageUrl: comboOffer.imageUrl ?? "",
            price: String(comboOffer.price),
            items: comboOffer.items,
        })
        setPickerCategoryFilter("all")
        setPickerVariantUuid("")
        setFormError(null)
        setDialogOpen(true)
    }

    function addItem() {
        const option = variantOptions.find((o) => o.variantUuid === pickerVariantUuid)
        if (!option) return
        setForm((f) => ({
            ...f,
            items: [
                ...f.items,
                { menuItemVariantUuid: option.variantUuid, menuItemName: option.menuItemName, portionType: option.portionType, quantity: 1 },
            ],
        }))
        setPickerVariantUuid("")
    }

    function removeItem(variantUuid: string) {
        setForm((f) => ({ ...f, items: f.items.filter((i) => i.menuItemVariantUuid !== variantUuid) }))
    }

    function setItemQuantity(variantUuid: string, quantity: number) {
        setForm((f) => ({
            ...f,
            items: f.items.map((i) => (i.menuItemVariantUuid === variantUuid ? { ...i, quantity } : i)),
        }))
    }

    async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault()
        setFormError(null)
        if (!form.name.trim()) {
            setFormError("Enter a name.")
            return
        }
        const price = parsePrice(form.price)
        if (price === null) {
            setFormError(PRICE_ERROR)
            return
        }
        if (form.items.some((item) => !isValidQuantity(item.quantity))) {
            setFormError(QUANTITY_ERROR)
            return
        }
        // Backend allows a combo offer without a photo, but the app requires
        // one - customers browsing the menu need to see what they're ordering.
        if (!form.imageUrl) {
            setFormError("Please upload a photo.")
            return
        }
        if (form.items.length === 0) {
            setFormError("Add at least one item.")
            return
        }
        setIsSaving(true)
        const payload: ComboOfferRequest = {
            name: form.name,
            imageUrl: form.imageUrl || null,
            price,
            items: form.items.map((i) => ({ menuItemVariantUuid: i.menuItemVariantUuid, quantity: i.quantity })),
        }
        try {
            if (editingUuid) {
                await api.put(`/api/backoffice/combo-offers/${editingUuid}`, payload)
            } else {
                await api.post("/api/backoffice/combo-offers", payload)
            }
        } catch (err) {
            setFormError(errorMessage(err, "Something went wrong. Please try again."))
            return
        } finally {
            setIsSaving(false)
        }

        toast.success(editingUuid ? `"${form.name}" updated.` : `"${form.name}" created.`)
        setDialogOpen(false)
        loadComboOffers().catch(() => toast.error("Saved, but the list couldn't refresh. Reload the page to see it."))
    }

    async function handleToggleActive(comboOffer: ComboOffer) {
        setPendingUuid(comboOffer.uuid)
        try {
            await api.patch(`/api/backoffice/combo-offers/${comboOffer.uuid}/${comboOffer.active ? "deactivate" : "reactivate"}`)
        } catch (err) {
            toast.error(errorMessage(err, "Something went wrong. Please try again."))
            return
        } finally {
            setPendingUuid(null)
        }

        toast.success(`"${comboOffer.name}" ${comboOffer.active ? "deactivated" : "reactivated"}.`)
        loadComboOffers().catch(() => toast.error("Updated, but the list couldn't refresh. Reload the page to see it."))
    }

    // Already-picked variants shouldn't be offered again - adding the same
    // variant twice isn't useful, just bump its quantity instead.
    const pickableOptions = variantOptions
        .filter((o) => !form.items.some((i) => i.menuItemVariantUuid === o.variantUuid))
        .filter((o) => pickerCategoryFilter === "all" || o.categoryUuid === pickerCategoryFilter)

    function handlePickerCategoryChange(value: string) {
        setPickerCategoryFilter(value)
        setPickerVariantUuid("") // the previously picked item may not be in this category
    }

    // Shared by the phone cards and the table.
    function renderActions(comboOffer: ComboOffer) {
        const isPending = pendingUuid === comboOffer.uuid
        return (
            <div className="flex justify-end gap-2">
                {comboOffer.imageUrl && (
                    <Button
                        variant="outline"
                        size="sm"
                        aria-label="Photo"
                        onClick={() => setPreviewImageUrl(comboOffer.imageUrl)}
                    >
                        <ImageIcon className="size-4" />
                        <span className="hidden lg:inline">Photo</span>
                    </Button>
                )}
                <Button variant="outline" size="sm" aria-label="Edit" onClick={() => openEdit(comboOffer)}>
                    <Pencil className="size-4" />
                    <span className="hidden lg:inline">Edit</span>
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    aria-label={comboOffer.active ? "Deactivate" : "Reactivate"}
                    disabled={isPending}
                    onClick={() => handleToggleActive(comboOffer)}
                >
                    {comboOffer.active ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    <span className="hidden lg:inline">{comboOffer.active ? "Deactivate" : "Reactivate"}</span>
                </Button>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-semibold">Combo Offers</h1>
                    <p className="text-muted-foreground mt-1">Manage fixed-price bundles of menu items.</p>
                </div>
                <Button onClick={openCreate} disabled={!variantOptions.length} className="sm:self-start">
                    <Plus className="size-4" />
                    Add combo offer
                </Button>
            </div>

            {loadFailed ? (
                <LoadError message="Couldn't load the combo offers." onRetry={retryLoad} />
            ) : (
                <>
                    <div className="space-y-3 lg:hidden">
                        {comboOffers === null &&
                            Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 w-full rounded-lg" />)}
                        {comboOffers?.length === 0 && <p className="text-muted-foreground rounded-lg border p-6 text-center">No combo offers yet.</p>}
                        {comboOffers?.map((comboOffer) => (
                            <Card key={comboOffer.uuid} size="sm">
                                <CardContent>
                                    <div className="flex items-start justify-between gap-2">
                                        <p className="min-w-0 font-medium wrap-break-word">{comboOffer.name}</p>
                                        <Badge variant={comboOffer.active ? "default" : "outline"}>{comboOffer.active ? "Active" : "Inactive"}</Badge>
                                    </div>
                                    <ComboItemList items={comboOffer.items} />
                                    <p className="text-sm font-medium">{comboOffer.price.toFixed(2)}</p>
                                    {renderActions(comboOffer)}
                                </CardContent>
                            </Card>
                        ))}
                    </div>

                    <div className="hidden rounded-lg border lg:block">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Items</TableHead>
                                    <TableHead>Price</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {comboOffers === null &&
                                    Array.from({ length: 3 }).map((_, i) => (
                                        <TableRow key={i}>
                                            <TableCell colSpan={5}>
                                                <Skeleton className="h-5 w-full" />
                                            </TableCell>
                                        </TableRow>
                                    ))}

                                {comboOffers?.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-muted-foreground text-center">
                                            No combo offers yet.
                                        </TableCell>
                                    </TableRow>
                                )}

                                {comboOffers?.map((comboOffer) => {
                                    return (
                                        <TableRow key={comboOffer.uuid}>
                                            <TableCell className="font-medium">{comboOffer.name}</TableCell>
                                            <TableCell>
                                                <ComboItemList items={comboOffer.items} />
                                            </TableCell>
                                            <TableCell>{comboOffer.price.toFixed(2)}</TableCell>
                                            <TableCell>
                                                <Badge variant={comboOffer.active ? "default" : "outline"}>
                                                    {comboOffer.active ? "Active" : "Inactive"}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                {renderActions(comboOffer)}
                                            </TableCell>
                                        </TableRow>
                                    )
                                })}
                            </TableBody>
                        </Table>
                    </div>
                </>
            )}

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>{editingUuid ? "Edit combo offer" : "Add combo offer"}</DialogTitle>
                        <DialogDescription>
                            {editingUuid ? "Update this combo offer's details." : "Bundle a few menu items together at a fixed price."}
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="min-w-0 space-y-4" noValidate>
                        <div className="space-y-2">
                            <Label htmlFor="combo-name">Name</Label>
                            <Input
                                id="combo-name"
                                autoFocus
                                value={form.name}
                                maxLength={100}
                                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                                disabled={isSaving}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="combo-price">Price</Label>
                            <Input
                                id="combo-price"
                                type="number"
                                min={0}
                                step="0.01"
                                value={form.price}
                                onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                                disabled={isSaving}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Items</Label>
                            {form.items.length > 0 && (
                                <ul className="space-y-2">
                                    {form.items.map((item) => (
                                        <li key={item.menuItemVariantUuid} className="flex items-center gap-2">
                                            <span className="min-w-0 flex-1 text-sm wrap-break-word">
                                                {item.menuItemName} ({portionLabel(item.portionType)})
                                            </span>
                                            <QuantityInput
                                                label={`Quantity of ${item.menuItemName}`}
                                                value={item.quantity}
                                                onChange={(quantity) => setItemQuantity(item.menuItemVariantUuid, quantity)}
                                                disabled={isSaving}
                                            />
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="icon-sm"
                                                aria-label="Remove"
                                                disabled={isSaving}
                                                onClick={() => removeItem(item.menuItemVariantUuid)}
                                            >
                                                <Trash2 className="size-4" />
                                            </Button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                                <Select value={pickerCategoryFilter} onValueChange={handlePickerCategoryChange}>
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
                                        <SelectValue placeholder="Add an item..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {pickableOptions.map((option) => (
                                            <SelectItem key={option.variantUuid} value={option.variantUuid}>
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <Button type="button" variant="outline" disabled={!pickerVariantUuid} onClick={addItem}>
                                    <Plus className="size-4" />
                                    Add
                                </Button>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="combo-image">Photo</Label>
                            {form.imageUrl && <img src={form.imageUrl} alt="" className="h-24 w-24 rounded-md border object-cover" />}
                            <Input
                                id="combo-image"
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
                                {editingUuid ? "Save changes" : "Create combo offer"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={previewImageUrl !== null} onOpenChange={(open) => !open && setPreviewImageUrl(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Photo</DialogTitle>
                    </DialogHeader>
                    {previewImageUrl && <img src={previewImageUrl} alt="" className="w-full rounded-md border object-contain" />}
                </DialogContent>
            </Dialog>
        </div>
    )
}

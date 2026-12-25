import { useEffect, useState, type ChangeEvent, type SubmitEvent } from "react"
import { isAxiosError } from "axios"
import toast from "react-hot-toast"
import { Eye, EyeOff, Image as ImageIcon, Loader2, Pencil, Plus } from "lucide-react"
import { api } from "@/lib/api"
import { parsePrice, PRICE_ERROR } from "@/lib/price"
import type { ComboOffer } from "@/types/combo-offer"
import type { Category, CategoryRequest, DeactivateMenuItemResult, MenuItem, MenuItemRequest } from "@/types/menu"
import LoadError from "@/components/LoadError"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

// A single price if the item only comes in one size, or "Normal / Large" if
// it has both portions (see MenuItemVariantResDto).
function priceLabel(item: MenuItem): string {
    if (item.variants.length === 1) return item.variants[0].price.toFixed(2)
    const normal = item.variants.find((v) => v.portionType === "NORMAL")
    const large = item.variants.find((v) => v.portionType === "LARGE")
    return `N: ${normal?.price.toFixed(2) ?? "-"} / L: ${large?.price.toFixed(2) ?? "-"}`
}

function errorMessage(err: unknown, fallback: string) {
    return (isAxiosError(err) ? err.response?.data?.message : null) ?? fallback
}

// Super Admin screen for the menu: categories and the items under them (see PRD 5.1).
export default function Menu() {
    const [categories, setCategories] = useState<Category[] | null>(null)
    const [loadFailed, setLoadFailed] = useState(false)

    function loadCategories() {
        return api.get<Category[]>("/api/backoffice/categories").then((res) => setCategories(res.data))
    }

    useEffect(() => {
        loadCategories().catch(() => setLoadFailed(true))
    }, [])

    function retryLoad() {
        setLoadFailed(false)
        loadCategories().catch(() => setLoadFailed(true))
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-semibold">Menu</h1>
                <p className="text-muted-foreground mt-1">Manage menu categories and items.</p>
            </div>

            {loadFailed ? (
                <LoadError message="Couldn't load the menu." onRetry={retryLoad} />
            ) : (
                <Tabs defaultValue="items">
                    <TabsList>
                        <TabsTrigger value="items">Menu Items</TabsTrigger>
                        <TabsTrigger value="categories">Categories</TabsTrigger>
                    </TabsList>
                    <TabsContent value="items" className="pt-4">
                        <MenuItemsTab categories={categories} />
                    </TabsContent>
                    <TabsContent value="categories" className="pt-4">
                        <CategoriesTab categories={categories} onReload={loadCategories} />
                    </TabsContent>
                </Tabs>
            )}
        </div>
    )
}

function CategoriesTab({ categories, onReload }: { categories: Category[] | null; onReload: () => Promise<void> }) {
    const [dialogOpen, setDialogOpen] = useState(false)
    const [editingUuid, setEditingUuid] = useState<string | null>(null)
    const [name, setName] = useState("")
    const [displayOrder, setDisplayOrder] = useState(0)
    const [isSaving, setIsSaving] = useState(false)
    const [formError, setFormError] = useState<string | null>(null)
    const [pendingUuid, setPendingUuid] = useState<string | null>(null)

    function openCreate() {
        setEditingUuid(null)
        setName("")
        setDisplayOrder(0)
        setFormError(null)
        setDialogOpen(true)
    }

    function openEdit(category: Category) {
        setEditingUuid(category.uuid)
        setName(category.name)
        setDisplayOrder(category.displayOrder)
        setFormError(null)
        setDialogOpen(true)
    }

    async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault()
        setFormError(null)
        if (!name.trim()) {
            setFormError("Enter a category name.")
            return
        }
        setIsSaving(true)
        const payload: CategoryRequest = { name, displayOrder }
        try {
            if (editingUuid) {
                await api.put(`/api/backoffice/categories/${editingUuid}`, payload)
            } else {
                await api.post("/api/backoffice/categories", payload)
            }
        } catch (err) {
            setFormError(errorMessage(err, "Something went wrong. Please try again."))
            return
        } finally {
            setIsSaving(false)
        }

        toast.success(editingUuid ? `"${name}" updated.` : `"${name}" created.`)
        setDialogOpen(false)
        onReload().catch(() => toast.error("Saved, but the list couldn't refresh. Reload the page to see it."))
    }

    async function handleToggleActive(category: Category) {
        setPendingUuid(category.uuid)
        try {
            await api.patch(`/api/backoffice/categories/${category.uuid}/${category.active ? "deactivate" : "reactivate"}`)
        } catch (err) {
            toast.error(errorMessage(err, "Something went wrong. Please try again."))
            return
        } finally {
            setPendingUuid(null)
        }

        toast.success(`"${category.name}" ${category.active ? "deactivated" : "reactivated"}.`)
        onReload().catch(() => toast.error("Updated, but the list couldn't refresh. Reload the page to see it."))
    }

    // Shared by the phone cards and the table.
    function renderActions(category: Category) {
        const isPending = pendingUuid === category.uuid
        return (
            <div className="flex justify-end gap-2">
                <Button variant="outline" size="sm" aria-label="Edit" onClick={() => openEdit(category)}>
                    <Pencil className="size-4" />
                    <span className="hidden lg:inline">Edit</span>
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    aria-label={category.active ? "Deactivate" : "Reactivate"}
                    disabled={isPending}
                    onClick={() => handleToggleActive(category)}
                >
                    {category.active ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    <span className="hidden lg:inline">{category.active ? "Deactivate" : "Reactivate"}</span>
                </Button>
            </div>
        )
    }

    return (
        <div className="space-y-4">
            <div className="flex justify-end">
                <Button onClick={openCreate}>
                    <Plus className="size-4" />
                    Add category
                </Button>
            </div>

            <div className="space-y-3 lg:hidden">
                {categories === null &&
                    Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 w-full rounded-lg" />)}
                {categories?.length === 0 && <p className="text-muted-foreground rounded-lg border p-6 text-center">No categories yet.</p>}
                {categories?.map((category) => (
                    <Card key={category.uuid} size="sm">
                        <CardContent>
                            <div className="flex items-start justify-between gap-2">
                                <p className="min-w-0 font-medium wrap-break-word">{category.name}</p>
                                <Badge variant={category.active ? "default" : "outline"}>{category.active ? "Active" : "Inactive"}</Badge>
                            </div>
                            <p className="text-muted-foreground text-sm">Display order: {category.displayOrder}</p>
                            {renderActions(category)}
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="hidden rounded-lg border lg:block">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Display order</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {categories === null &&
                            Array.from({ length: 3 }).map((_, i) => (
                                <TableRow key={i}>
                                    <TableCell colSpan={4}>
                                        <Skeleton className="h-5 w-full" />
                                    </TableCell>
                                </TableRow>
                            ))}

                        {categories?.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={4} className="text-muted-foreground text-center">
                                    No categories yet.
                                </TableCell>
                            </TableRow>
                        )}

                        {categories?.map((category) => {
                            return (
                                <TableRow key={category.uuid}>
                                    <TableCell className="font-medium">{category.name}</TableCell>
                                    <TableCell>{category.displayOrder}</TableCell>
                                    <TableCell>
                                        <Badge variant={category.active ? "default" : "outline"}>
                                            {category.active ? "Active" : "Inactive"}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        {renderActions(category)}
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
                        <DialogTitle>{editingUuid ? "Edit category" : "Add category"}</DialogTitle>
                        <DialogDescription>
                            {editingUuid
                                ? "Update this category's name or display order."
                                : 'Create a new menu category, e.g. "Burgers".'}
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                        <div className="space-y-2">
                            <Label htmlFor="category-name">Name</Label>
                            <Input
                                id="category-name"
                                autoFocus
                                value={name}
                                maxLength={100}
                                onChange={(e) => setName(e.target.value)}
                                disabled={isSaving}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="category-order">Display order</Label>
                            <Input
                                id="category-order"
                                type="number"
                                value={displayOrder}
                                onChange={(e) => setDisplayOrder(Number(e.target.value))}
                                disabled={isSaving}
                            />
                        </div>
                        {formError && <p className="text-destructive text-sm">{formError}</p>}
                        <DialogFooter>
                            <Button type="submit" disabled={isSaving}>
                                {isSaving && <Loader2 className="size-4 animate-spin" />}
                                {editingUuid ? "Save changes" : "Create category"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    )
}

type MenuItemForm = {
    categoryUuid: string
    name: string
    description: string
    imageUrl: string
    hasMultiplePortions: boolean
    price: string
    normalPrice: string
    largePrice: string
}

const EMPTY_FORM: MenuItemForm = {
    categoryUuid: "",
    name: "",
    description: "",
    imageUrl: "",
    hasMultiplePortions: false,
    price: "",
    normalPrice: "",
    largePrice: "",
}

// The price fields to send, or null when one of them isn't a real price.
function getPrices(form: MenuItemForm) {
    if (!form.hasMultiplePortions) {
        const price = parsePrice(form.price)
        return price === null ? null : { price }
    }
    const normalPrice = parsePrice(form.normalPrice)
    const largePrice = parsePrice(form.largePrice)
    return normalPrice === null || largePrice === null ? null : { normalPrice, largePrice }
}

function MenuItemsTab({ categories }: { categories: Category[] | null }) {
    const [items, setItems] = useState<MenuItem[] | null>(null)
    const [itemsFailed, setItemsFailed] = useState(false)
    const [categoryFilter, setCategoryFilter] = useState("all")
    const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null)
    const [comboQuestion, setComboQuestion] = useState<{ item: MenuItem; combos: ComboOffer[] } | null>(null)

    function loadItems(filter: string) {
        const params = filter === "all" ? {} : { categoryUuid: filter }
        return api.get<MenuItem[]>("/api/backoffice/menu-items", { params }).then((res) => {
            setItems(res.data)
            setItemsFailed(false)
        })
    }

    useEffect(() => {
        loadItems(categoryFilter).catch(() => setItemsFailed(true))
    }, [categoryFilter])

    const [dialogOpen, setDialogOpen] = useState(false)
    const [editingUuid, setEditingUuid] = useState<string | null>(null)
    const [form, setForm] = useState<MenuItemForm>(EMPTY_FORM)
    // Once an item already has two portions, it can't shrink back to one
    // (MenuItemService.updateVariants rejects that) - so lock the switch on.
    const [lockPortions, setLockPortions] = useState(false)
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
            const res = await api.post<{ url: string }>("/api/backoffice/uploads/menu-item-image", body)
            setForm((f) => ({ ...f, imageUrl: res.data.url }))
        } catch (err) {
            toast.error(errorMessage(err, "Failed to upload the image. Please try again."))
        } finally {
            setIsUploadingImage(false)
        }
    }

    function openCreate() {
        setEditingUuid(null)
        setForm({ ...EMPTY_FORM, categoryUuid: categories?.[0]?.uuid ?? "" })
        setLockPortions(false)
        setFormError(null)
        setDialogOpen(true)
    }

    function openEdit(item: MenuItem) {
        const hasMultiplePortions = item.variants.length > 1
        const normal = item.variants.find((v) => v.portionType === "NORMAL")
        const large = item.variants.find((v) => v.portionType === "LARGE")
        setEditingUuid(item.uuid)
        setForm({
            categoryUuid: item.categoryUuid,
            name: item.name,
            description: item.description ?? "",
            imageUrl: item.imageUrl ?? "",
            hasMultiplePortions,
            price: hasMultiplePortions ? "" : String(normal?.price ?? ""),
            normalPrice: hasMultiplePortions ? String(normal?.price ?? "") : "",
            largePrice: hasMultiplePortions ? String(large?.price ?? "") : "",
        })
        setLockPortions(hasMultiplePortions)
        setFormError(null)
        setDialogOpen(true)
    }

    async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault()
        setFormError(null)
        if (!form.name.trim()) {
            setFormError("Enter a name.")
            return
        }
        const prices = getPrices(form)
        if (!prices) {
            setFormError(PRICE_ERROR)
            return
        }
        // Backend allows a menu item without a photo, but the app requires
        // one - customers browsing the menu need to see what they're ordering.
        if (!form.imageUrl) {
            setFormError("Please upload a photo.")
            return
        }
        setIsSaving(true)
        const payload: MenuItemRequest = {
            categoryUuid: form.categoryUuid,
            name: form.name,
            description: form.description || null,
            imageUrl: form.imageUrl || null,
            hasMultiplePortions: form.hasMultiplePortions,
            ...prices,
        }
        try {
            if (editingUuid) {
                await api.put(`/api/backoffice/menu-items/${editingUuid}`, payload)
            } else {
                await api.post("/api/backoffice/menu-items", payload)
            }
        } catch (err) {
            setFormError(errorMessage(err, "Something went wrong. Please try again."))
            return
        } finally {
            setIsSaving(false)
        }

        toast.success(editingUuid ? `"${form.name}" updated.` : `"${form.name}" created.`)
        setDialogOpen(false)
        loadItems(categoryFilter).catch(() => toast.error("Saved, but the list couldn't refresh. Reload the page to see it."))
    }

    // Ask first when combo offers use this item.
    async function handleToggleClick(item: MenuItem) {
        setPendingUuid(item.uuid)
        try {
            const [comboRes, itemRes] = await Promise.all([
                api.get<ComboOffer[]>("/api/backoffice/combo-offers"),
                api.get<MenuItem[]>("/api/backoffice/menu-items"),
            ])
            const itemVariants = item.variants.map((v) => v.uuid)
            // A combo can't be turned on while another of its items is off.
            const otherOffVariants = itemRes.data
                .filter((other) => !other.active && other.uuid !== item.uuid)
                .flatMap((other) => other.variants.map((v) => v.uuid))
            const combos = comboRes.data.filter(
                (combo) =>
                    combo.active === item.active &&
                    combo.items.some((i) => itemVariants.includes(i.menuItemVariantUuid)) &&
                    (item.active || !combo.items.some((i) => otherOffVariants.includes(i.menuItemVariantUuid))),
            )
            if (combos.length > 0) {
                setComboQuestion({ item, combos })
                return
            }
        } catch (err) {
            toast.error(errorMessage(err, "Something went wrong. Please try again."))
            return
        } finally {
            setPendingUuid(null)
        }
        await handleToggleActive(item)
    }

    function answerComboQuestion(item: MenuItem, combosToReactivate: ComboOffer[] = []) {
        setComboQuestion(null)
        handleToggleActive(item, combosToReactivate)
    }

    async function handleToggleActive(item: MenuItem, combosToReactivate: ComboOffer[] = []) {
        setPendingUuid(item.uuid)
        try {
            if (item.active) {
                const res = await api.patch<DeactivateMenuItemResult>(`/api/backoffice/menu-items/${item.uuid}/deactivate`)
                const count = res.data.deactivatedComboOfferCount
                toast.success(
                    count > 0
                        ? `"${item.name}" deactivated. ${count} combo offer${count === 1 ? "" : "s"} using it ${count === 1 ? "was" : "were"} deactivated too.`
                        : `"${item.name}" deactivated.`,
                )
            } else {
                await api.patch(`/api/backoffice/menu-items/${item.uuid}/reactivate`)
                const results = await Promise.allSettled(
                    combosToReactivate.map((combo) => api.patch(`/api/backoffice/combo-offers/${combo.uuid}/reactivate`)),
                )
                if (results.some((r) => r.status === "rejected")) {
                    toast.error(`"${item.name}" reactivated, but not all its combo offers. Check the Combo Offers page.`)
                } else {
                    const count = combosToReactivate.length
                    toast.success(
                        count > 0
                            ? `"${item.name}" and ${count} combo offer${count === 1 ? "" : "s"} reactivated.`
                            : `"${item.name}" reactivated.`,
                    )
                }
            }
        } catch (err) {
            toast.error(errorMessage(err, "Something went wrong. Please try again."))
            return
        } finally {
            setPendingUuid(null)
        }

        loadItems(categoryFilter).catch(() => toast.error("Updated, but the list couldn't refresh. Reload the page to see it."))
    }

    // Shared by the phone cards and the table.
    function renderActions(item: MenuItem) {
        const isPending = pendingUuid === item.uuid
        return (
            <div className="flex justify-end gap-2">
                {item.imageUrl && (
                    <Button variant="outline" size="sm" aria-label="Photo" onClick={() => setPreviewImageUrl(item.imageUrl)}>
                        <ImageIcon className="size-4" />
                        <span className="hidden lg:inline">Photo</span>
                    </Button>
                )}
                <Button variant="outline" size="sm" aria-label="Edit" onClick={() => openEdit(item)}>
                    <Pencil className="size-4" />
                    <span className="hidden lg:inline">Edit</span>
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    aria-label={item.active ? "Deactivate" : "Reactivate"}
                    disabled={isPending}
                    onClick={() => handleToggleClick(item)}
                >
                    {item.active ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    <span className="hidden lg:inline">{item.active ? "Deactivate" : "Reactivate"}</span>
                </Button>
            </div>
        )
    }

    return (
        <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger className="w-full sm:w-56">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All categories</SelectItem>
                        {categories?.map((category) => (
                            <SelectItem key={category.uuid} value={category.uuid}>
                                {category.name}
                                {!category.active && " (inactive)"}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <Button onClick={openCreate} disabled={!categories?.length} className="sm:self-start">
                    <Plus className="size-4" />
                    Add item
                </Button>
            </div>

            {itemsFailed ? (
                <LoadError message="Couldn't load the menu items." onRetry={() => loadItems(categoryFilter).catch(() => toast.error("Still can't load the menu items."))} />
            ) : (
                <>
                    <div className="space-y-3 lg:hidden">
                        {items === null &&
                            Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 w-full rounded-lg" />)}
                        {items?.length === 0 && <p className="text-muted-foreground rounded-lg border p-6 text-center">No menu items yet.</p>}
                        {items?.map((item) => (
                            <Card key={item.uuid} size="sm">
                                <CardContent>
                                    <div className="flex items-start justify-between gap-2">
                                        <p className="min-w-0 font-medium wrap-break-word">{item.name}</p>
                                        <Badge variant={item.active ? "default" : "outline"}>{item.active ? "Active" : "Inactive"}</Badge>
                                    </div>
                                    <p className="text-sm">
                                        <span className="text-muted-foreground">{item.categoryName}</span> &middot; {priceLabel(item)}
                                    </p>
                                    {renderActions(item)}
                                </CardContent>
                            </Card>
                        ))}
                    </div>

                    <div className="hidden rounded-lg border lg:block">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Category</TableHead>
                                    <TableHead>Price</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {items === null &&
                                    Array.from({ length: 3 }).map((_, i) => (
                                        <TableRow key={i}>
                                            <TableCell colSpan={5}>
                                                <Skeleton className="h-5 w-full" />
                                            </TableCell>
                                        </TableRow>
                                    ))}

                                {items?.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-muted-foreground text-center">
                                            No menu items yet.
                                        </TableCell>
                                    </TableRow>
                                )}

                                {items?.map((item) => {
                                    return (
                                        <TableRow key={item.uuid}>
                                            <TableCell className="font-medium">{item.name}</TableCell>
                                            <TableCell>{item.categoryName}</TableCell>
                                            <TableCell>{priceLabel(item)}</TableCell>
                                            <TableCell>
                                                <Badge variant={item.active ? "default" : "outline"}>
                                                    {item.active ? "Active" : "Inactive"}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                {renderActions(item)}
                                            </TableCell>
                                        </TableRow>
                                    )
                                })}
                            </TableBody>
                        </Table>
                    </div>
                </>
            )}

            {comboQuestion && (
                <ComboQuestionDialog {...comboQuestion} onAnswer={answerComboQuestion} onCancel={() => setComboQuestion(null)} />
            )}

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editingUuid ? "Edit menu item" : "Add menu item"}</DialogTitle>
                        <DialogDescription>
                            {editingUuid ? "Update this item's details." : "Add a new dish or drink to the menu."}
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                        <div className="space-y-2">
                            <Label htmlFor="item-category">Category</Label>
                            <Select
                                value={form.categoryUuid}
                                onValueChange={(value) => setForm((f) => ({ ...f, categoryUuid: value }))}
                            >
                                <SelectTrigger id="item-category" className="w-full">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {categories?.map((category) => (
                                        <SelectItem key={category.uuid} value={category.uuid}>
                                            {category.name}
                                            {!category.active && " (inactive)"}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="item-name">Name</Label>
                            <Input
                                id="item-name"
                                autoFocus
                                value={form.name}
                                maxLength={100}
                                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                                disabled={isSaving}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="item-description">Description</Label>
                            <Input
                                id="item-description"
                                value={form.description}
                                maxLength={255}
                                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                                disabled={isSaving}
                            />
                        </div>
                        <div className="flex items-center justify-between gap-2 rounded-md border p-3">
                            <div>
                                <Label htmlFor="item-multiple-portions">Two portion sizes</Label>
                                <p className="text-muted-foreground text-sm">Sell this item in Normal and Large sizes, each with its own price.</p>
                                {lockPortions && (
                                    <p className="text-muted-foreground text-sm">Already has two sizes - can't go back to one.</p>
                                )}
                            </div>
                            <Switch
                                id="item-multiple-portions"
                                checked={form.hasMultiplePortions}
                                onCheckedChange={(checked) => setForm((f) => ({ ...f, hasMultiplePortions: checked }))}
                                disabled={isSaving || lockPortions}
                            />
                        </div>
                        {form.hasMultiplePortions ? (
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="item-price-normal">Normal price</Label>
                                    <Input
                                        id="item-price-normal"
                                        type="number"
                                        min={0}
                                        step="0.01"
                                        value={form.normalPrice}
                                        onChange={(e) => setForm((f) => ({ ...f, normalPrice: e.target.value }))}
                                        disabled={isSaving}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="item-price-large">Large price</Label>
                                    <Input
                                        id="item-price-large"
                                        type="number"
                                        min={0}
                                        step="0.01"
                                        value={form.largePrice}
                                        onChange={(e) => setForm((f) => ({ ...f, largePrice: e.target.value }))}
                                        disabled={isSaving}
                                        required
                                    />
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                <Label htmlFor="item-price">Price</Label>
                                <Input
                                    id="item-price"
                                    type="number"
                                    min={0}
                                    step="0.01"
                                    value={form.price}
                                    onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                                    disabled={isSaving}
                                    required
                                />
                            </div>
                        )}
                        <div className="space-y-2">
                            <Label htmlFor="item-image">Photo</Label>
                            {form.imageUrl && (
                                <img
                                    src={form.imageUrl}
                                    alt=""
                                    className="h-24 w-24 rounded-md border object-cover"
                                />
                            )}
                            <Input
                                id="item-image"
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
                                {editingUuid ? "Save changes" : "Create item"}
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

type ComboQuestionDialogProps = {
    item: MenuItem
    combos: ComboOffer[]
    onAnswer: (item: MenuItem, combosToReactivate?: ComboOffer[]) => void
    onCancel: () => void
}

function ComboQuestionDialog({ item, combos, onAnswer, onCancel }: ComboQuestionDialogProps) {
    const one = combos.length === 1
    const countLabel = `${combos.length} combo offer${one ? "" : "s"}`
    const names = combos.map((combo) => combo.name).join(", ")

    return (
        <Dialog open onOpenChange={(open) => !open && onCancel()}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        {item.active ? "Deactivate" : "Reactivate"} "{item.name}"?
                    </DialogTitle>
                    <DialogDescription>
                        {item.active
                            ? `This will also deactivate ${countLabel}: ${names}.`
                            : `${countLabel} using it ${one ? "is" : "are"} also inactive: ${names}. Reactivate ${one ? "it" : "them"} too?`}
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    {item.active ? (
                        <>
                            <Button variant="outline" onClick={onCancel}>
                                Cancel
                            </Button>
                            <Button variant="destructive" onClick={() => onAnswer(item)}>
                                Deactivate
                            </Button>
                        </>
                    ) : (
                        <>
                            <Button variant="outline" onClick={() => onAnswer(item)}>
                                No, only the item
                            </Button>
                            <Button onClick={() => onAnswer(item, combos)}>Yes, reactivate {one ? "both" : "all"}</Button>
                        </>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

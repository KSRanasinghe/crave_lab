import { useEffect, useState, type ChangeEvent, type SubmitEvent } from "react"
import { isAxiosError } from "axios"
import toast from "react-hot-toast"
import { Eye, EyeOff, Loader2, Pencil, Plus } from "lucide-react"
import { api } from "@/lib/api"
import type { Category, CategoryRequest, MenuItem, MenuItemRequest } from "@/types/menu"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

function errorMessage(err: unknown, fallback: string) {
    return (isAxiosError(err) ? err.response?.data?.message : null) ?? fallback
}

// Super Admin screen for the menu: categories and the items under them
// (see PRD 5.1). Marking an item out of stock is Kitchen's job, not shown here.
export default function Menu() {
    const [categories, setCategories] = useState<Category[] | null>(null)

    function loadCategories() {
        return api.get<Category[]>("/api/backoffice/categories").then((res) => setCategories(res.data))
    }

    useEffect(() => {
        loadCategories().catch((err) => toast.error(errorMessage(err, "Failed to load categories.")))
    }, [])

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-semibold">Menu</h1>
                <p className="text-muted-foreground mt-1">Manage menu categories and items.</p>
            </div>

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

    return (
        <div className="space-y-4">
            <div className="flex justify-end">
                <Button onClick={openCreate}>
                    <Plus className="size-4" />
                    Add category
                </Button>
            </div>

            <div className="rounded-lg border">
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
                            const isPending = pendingUuid === category.uuid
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
                                        <div className="flex justify-end gap-2">
                                            <Button variant="outline" size="sm" onClick={() => openEdit(category)}>
                                                <Pencil className="size-4" />
                                                Edit
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                disabled={isPending}
                                                onClick={() => handleToggleActive(category)}
                                            >
                                                {category.active ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                                {category.active ? "Deactivate" : "Reactivate"}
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
    price: string
    imageUrl: string
}

const EMPTY_FORM: MenuItemForm = { categoryUuid: "", name: "", description: "", price: "", imageUrl: "" }

function MenuItemsTab({ categories }: { categories: Category[] | null }) {
    const [items, setItems] = useState<MenuItem[] | null>(null)
    const [categoryFilter, setCategoryFilter] = useState("all")

    function loadItems(filter: string) {
        const params = filter === "all" ? {} : { categoryUuid: filter }
        return api.get<MenuItem[]>("/api/backoffice/menu-items", { params }).then((res) => setItems(res.data))
    }

    useEffect(() => {
        loadItems(categoryFilter).catch((err) => toast.error(errorMessage(err, "Failed to load menu items.")))
    }, [categoryFilter])

    const [dialogOpen, setDialogOpen] = useState(false)
    const [editingUuid, setEditingUuid] = useState<string | null>(null)
    const [form, setForm] = useState<MenuItemForm>(EMPTY_FORM)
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
        setFormError(null)
        setDialogOpen(true)
    }

    function openEdit(item: MenuItem) {
        setEditingUuid(item.uuid)
        setForm({
            categoryUuid: item.categoryUuid,
            name: item.name,
            description: item.description ?? "",
            price: String(item.price),
            imageUrl: item.imageUrl ?? "",
        })
        setFormError(null)
        setDialogOpen(true)
    }

    async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault()
        setFormError(null)
        setIsSaving(true)
        const payload: MenuItemRequest = {
            categoryUuid: form.categoryUuid,
            name: form.name,
            description: form.description || null,
            price: Number(form.price),
            imageUrl: form.imageUrl || null,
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

    async function handleToggleActive(item: MenuItem) {
        setPendingUuid(item.uuid)
        try {
            await api.patch(`/api/backoffice/menu-items/${item.uuid}/${item.active ? "deactivate" : "reactivate"}`)
        } catch (err) {
            toast.error(errorMessage(err, "Something went wrong. Please try again."))
            return
        } finally {
            setPendingUuid(null)
        }

        toast.success(`"${item.name}" ${item.active ? "deactivated" : "reactivated"}.`)
        loadItems(categoryFilter).catch(() => toast.error("Updated, but the list couldn't refresh. Reload the page to see it."))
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

            <div className="rounded-lg border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Category</TableHead>
                            <TableHead>Price</TableHead>
                            <TableHead>Stock</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {items === null &&
                            Array.from({ length: 3 }).map((_, i) => (
                                <TableRow key={i}>
                                    <TableCell colSpan={6}>
                                        <Skeleton className="h-5 w-full" />
                                    </TableCell>
                                </TableRow>
                            ))}

                        {items?.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={6} className="text-muted-foreground text-center">
                                    No menu items yet.
                                </TableCell>
                            </TableRow>
                        )}

                        {items?.map((item) => {
                            const isPending = pendingUuid === item.uuid
                            return (
                                <TableRow key={item.uuid}>
                                    <TableCell className="font-medium">{item.name}</TableCell>
                                    <TableCell>{item.categoryName}</TableCell>
                                    <TableCell>{item.price.toFixed(2)}</TableCell>
                                    <TableCell>
                                        <Badge variant={item.inStock ? "default" : "outline"}>
                                            {item.inStock ? "In stock" : "Out of stock"}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={item.active ? "default" : "outline"}>
                                            {item.active ? "Active" : "Inactive"}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex justify-end gap-2">
                                            <Button variant="outline" size="sm" onClick={() => openEdit(item)}>
                                                <Pencil className="size-4" />
                                                Edit
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                disabled={isPending}
                                                onClick={() => handleToggleActive(item)}
                                            >
                                                {item.active ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                                {item.active ? "Deactivate" : "Reactivate"}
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
                                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                                disabled={isSaving}
                            />
                        </div>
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
        </div>
    )
}

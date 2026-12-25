import { useEffect, useState, type SubmitEvent } from "react"
import { isAxiosError } from "axios"
import toast from "react-hot-toast"
import { Copy, KeyRound, Loader2, Plus, UserCheck, UserX } from "lucide-react"
import { api } from "@/lib/api"
import { useAuth } from "@/context/auth-context"
import type { BackofficeRole } from "@/types/auth"
import type { BackofficeUser, GeneratePasswordResponse } from "@/types/backoffice-user"
import LoadError from "@/components/LoadError"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"

const ROLE_OPTIONS: { value: BackofficeRole; label: string }[] = [
    { value: "SUPER_ADMIN", label: "Super Admin" },
    { value: "CASHIER", label: "Cashier" },
    { value: "KITCHEN", label: "Kitchen" },
]

function formatRole(role: BackofficeRole) {
    return role.toLowerCase().split("_").map((word) => word[0].toUpperCase() + word.slice(1)).join(" ")
}

function errorMessage(err: unknown, fallback: string) {
    return (isAxiosError(err) ? err.response?.data?.message : null) ?? fallback
}

// Same character set the backend's own generate-password endpoint uses -
// no 0/O or 1/I/l, so it's still easy to read out or type by hand.
const PASSWORD_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789"

function generateRandomPassword(length = 12) {
    const randomValues = crypto.getRandomValues(new Uint32Array(length))
    return Array.from(randomValues, (n) => PASSWORD_CHARS[n % PASSWORD_CHARS.length]).join("")
}

// Super Admin screen for the backoffice login accounts (Cashier/Kitchen/
// Super Admin) - not an HR staff directory, just who can log into this app.
export default function Accounts() {
    const { auth } = useAuth()
    const [users, setUsers] = useState<BackofficeUser[] | null>(null)
    const [loadFailed, setLoadFailed] = useState(false)
    const [pendingUuid, setPendingUuid] = useState<string | null>(null)

    const [createOpen, setCreateOpen] = useState(false)
    const [newUsername, setNewUsername] = useState("")
    const [newPassword, setNewPassword] = useState("")
    const [newRole, setNewRole] = useState<BackofficeRole>("CASHIER")
    const [createError, setCreateError] = useState<string | null>(null)
    const [isCreating, setIsCreating] = useState(false)

    const [generatedPassword, setGeneratedPassword] = useState<GeneratePasswordResponse | null>(null)

    function loadUsers() {
        return api.get<BackofficeUser[]>("/api/backoffice/users").then((res) => setUsers(res.data))
    }

    useEffect(() => {
        loadUsers().catch(() => setLoadFailed(true))
    }, [])

    function retryLoad() {
        setLoadFailed(false)
        loadUsers().catch(() => setLoadFailed(true))
    }

    async function handleCreate(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault()
        setCreateError(null)
        if (!newUsername.trim()) {
            setCreateError("Enter a username.")
            return
        }
        setIsCreating(true)
        try {
            await api.post("/api/backoffice/users", { username: newUsername, password: newPassword, role: newRole })
        } catch (err) {
            setCreateError(errorMessage(err, "Something went wrong. Please try again."))
            return
        } finally {
            setIsCreating(false)
        }

        toast.success(`Account "${newUsername}" created.`)
        setCreateOpen(false)
        setNewUsername("")
        setNewPassword("")
        setNewRole("CASHIER")
        // The account is already created at this point - a failure here is
        // just a stale list, not a failed creation, so it gets its own toast.
        loadUsers().catch(() => toast.error("Account created, but the list couldn't refresh. Reload the page to see it."))
    }

    async function handleToggleActive(user: BackofficeUser) {
        setPendingUuid(user.uuid)
        try {
            await api.patch(`/api/backoffice/users/${user.uuid}/${user.active ? "deactivate" : "reactivate"}`)
        } catch (err) {
            toast.error(errorMessage(err, "Something went wrong. Please try again."))
            return
        } finally {
            setPendingUuid(null)
        }

        toast.success(`"${user.username}" ${user.active ? "deactivated" : "reactivated"}.`)
        loadUsers().catch(() => toast.error("Updated, but the list couldn't refresh. Reload the page to see it."))
    }

    async function handleGeneratePassword(user: BackofficeUser) {
        setPendingUuid(user.uuid)
        try {
            const { data } = await api.patch<GeneratePasswordResponse>(`/api/backoffice/users/${user.uuid}/generate-password`)
            setGeneratedPassword(data)
        } catch (err) {
            toast.error(errorMessage(err, "Something went wrong. Please try again."))
        } finally {
            setPendingUuid(null)
        }
    }

    function copyGeneratedPassword() {
        if (!generatedPassword) return
        navigator.clipboard
            .writeText(generatedPassword.newPassword)
            .then(() => toast.success("Password copied."))
            .catch(() => toast.error("Couldn't copy the password - copy it manually instead."))
    }

    // Shared by the phone cards and the table.
    function renderActions(user: BackofficeUser) {
        const isSelf = user.username === auth?.username
        const isPending = pendingUuid === user.uuid
        return (
            <div className="flex justify-end gap-2">
                <Button
                    variant="outline"
                    size="sm"
                    disabled={isSelf || isPending}
                    onClick={() => handleGeneratePassword(user)}
                >
                    {isPending ? <Loader2 className="size-4 animate-spin" /> : <KeyRound className="size-4" />}
                    Generate password
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    disabled={isSelf || isPending}
                    onClick={() => handleToggleActive(user)}
                >
                    {user.active ? <UserX className="size-4" /> : <UserCheck className="size-4" />}
                    {user.active ? "Deactivate" : "Reactivate"}
                </Button>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-semibold">Accounts</h1>
                    <p className="text-muted-foreground mt-1">
                        Backoffice login accounts for Cashier, Kitchen and Super Admin staff.
                    </p>
                </div>
                <Button onClick={() => setCreateOpen(true)} className="sm:self-start">
                    <Plus className="size-4" />
                    Add account
                </Button>
            </div>

            {users === null && loadFailed ? (
                <LoadError message="Couldn't load the accounts." onRetry={retryLoad} />
            ) : (
                <>
                    <div className="space-y-3 lg:hidden">
                        {users === null &&
                            Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 w-full rounded-lg" />)}
                        {users?.length === 0 && <p className="text-muted-foreground rounded-lg border p-6 text-center">No accounts yet.</p>}
                        {users?.map((user) => (
                            <Card key={user.uuid} size="sm">
                                <CardContent>
                                    <div className="flex items-start justify-between gap-2">
                                        <p className="min-w-0 font-medium wrap-break-word">
                                            {user.username}
                                            {user.username === auth?.username && <span className="text-muted-foreground ml-2 text-xs">(you)</span>}
                                        </p>
                                        <Badge variant={user.active ? "default" : "outline"}>{user.active ? "Active" : "Inactive"}</Badge>
                                    </div>
                                    <p className="text-muted-foreground text-sm">{formatRole(user.role)}</p>
                                    {renderActions(user)}
                                </CardContent>
                            </Card>
                        ))}
                    </div>

                    <div className="hidden rounded-lg border lg:block">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Username</TableHead>
                                    <TableHead>Role</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {users === null &&
                                    Array.from({ length: 3 }).map((_, i) => (
                                        <TableRow key={i}>
                                            <TableCell colSpan={4}>
                                                <Skeleton className="h-5 w-full" />
                                            </TableCell>
                                        </TableRow>
                                    ))}

                                {users?.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={4} className="text-muted-foreground text-center">
                                            No accounts yet.
                                        </TableCell>
                                    </TableRow>
                                )}

                                {users?.map((user) => {
                                    const isSelf = user.username === auth?.username
                                    return (
                                        <TableRow key={user.uuid}>
                                            <TableCell className="font-medium">
                                                {user.username}
                                                {isSelf && <span className="text-muted-foreground ml-2 text-xs">(you)</span>}
                                            </TableCell>
                                            <TableCell>{formatRole(user.role)}</TableCell>
                                            <TableCell>
                                                <Badge variant={user.active ? "default" : "outline"}>
                                                    {user.active ? "Active" : "Inactive"}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                {renderActions(user)}
                                            </TableCell>
                                        </TableRow>
                                    )
                                })}
                            </TableBody>
                        </Table>
                    </div>
                </>
            )}

            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add account</DialogTitle>
                        <DialogDescription>Create a login for a new Cashier, Kitchen or Super Admin staff member.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreate} className="space-y-4" noValidate>
                        <div className="space-y-2">
                            <Label htmlFor="new-username">Username</Label>
                            <Input
                                id="new-username"
                                autoFocus
                                value={newUsername}
                                maxLength={50}
                                onChange={(e) => setNewUsername(e.target.value)}
                                disabled={isCreating}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="new-password">Password</Label>
                            <div className="relative">
                                <Input
                                    id="new-password"
                                    type="password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    disabled={isCreating}
                                    minLength={6}
                                    maxLength={72}
                                    required
                                    className="pr-10"
                                />
                                <button
                                    type="button"
                                    onClick={() => setNewPassword(generateRandomPassword())}
                                    disabled={isCreating}
                                    className="text-muted-foreground hover:text-foreground absolute inset-y-0 right-0 flex w-10 items-center justify-center"
                                    aria-label="Generate random password"
                                >
                                    <KeyRound className="size-4" />
                                </button>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="new-role">Role</Label>
                            <Select value={newRole} onValueChange={(value) => setNewRole(value as BackofficeRole)}>
                                <SelectTrigger id="new-role" className="w-full">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {ROLE_OPTIONS.map((role) => (
                                        <SelectItem key={role.value} value={role.value}>
                                            {role.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        {createError && <p className="text-destructive text-sm">{createError}</p>}
                        <DialogFooter>
                            <Button type="submit" disabled={isCreating}>
                                {isCreating && <Loader2 className="size-4 animate-spin" />}
                                Create account
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={generatedPassword !== null} onOpenChange={(open) => !open && setGeneratedPassword(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>New password generated</DialogTitle>
                        <DialogDescription>
                            This is shown only once - share it with {generatedPassword?.username} securely, they'll need it to log in.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="flex items-center gap-2">
                        <code className="bg-muted flex-1 rounded-md px-3 py-2 font-mono text-sm">
                            {generatedPassword?.newPassword}
                        </code>
                        <Button type="button" variant="outline" size="icon" onClick={copyGeneratedPassword} aria-label="Copy password">
                            <Copy className="size-4" />
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}

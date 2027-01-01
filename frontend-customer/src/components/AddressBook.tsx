import { useEffect, useRef, useState } from "react"
import type { FormEvent } from "react"
import toast from "react-hot-toast"
import AddressCard from "@/components/AddressCard"
import DeleteAddressDialog from "@/components/DeleteAddressDialog"
import Field from "@/components/Field"
import { Input } from "@/components/ui/input"
import { api, errorMessage } from "@/lib/api"
import { isLoggedIn } from "@/lib/auth-storage"
import type { Address } from "@/types/customer"

const ADDRESSES_URL = "/api/customer/addresses"

// The same limit as in the backend.
const MAX_ADDRESSES = 5

const EMPTY = { addressLine1: "", addressLine2: "", city: "" }

const inputStyle = "bg-background h-12 rounded-xl px-4 md:text-base"

// The address form, and the saved addresses next to it.
export default function AddressBook() {
    // null means "still loading".
    const [addresses, setAddresses] = useState<Address[] | null>(null)
    const [failed, setFailed] = useState(false)
    const [form, setForm] = useState(EMPTY)
    // The uuid of the address in the form. null means "adding a new one".
    const [editing, setEditing] = useState<string | null>(null)
    const [isSaving, setIsSaving] = useState(false)
    // The address the delete pop-up is asking about.
    const [deleting, setDeleting] = useState<Address | null>(null)
    const [isBusy, setIsBusy] = useState(false)
    const firstInput = useRef<HTMLInputElement>(null)

    const isFull = !editing && addresses !== null && addresses.length >= MAX_ADDRESSES

    useEffect(() => {
        api.get<Address[]>(ADDRESSES_URL)
            .then(({ data }) => setAddresses(data))
            .catch(() => setFailed(true))
    }, [])

    // On a phone this also scrolls up to the form.
    useEffect(() => {
        if (editing) firstInput.current?.focus()
    }, [editing])

    // Copies the form and changes only one field in the copy.
    function change(field: keyof typeof EMPTY, value: string) {
        setForm({ ...form, [field]: value })
    }

    function handleEdit(address: Address) {
        // An open message would cover the buttons on a phone.
        toast.dismiss("account")
        setForm({
            addressLine1: address.addressLine1,
            addressLine2: address.addressLine2 ?? "",
            city: address.city,
        })
        setEditing(address.uuid)
    }

    function closeEdit() {
        setForm(EMPTY)
        setEditing(null)
    }

    async function handleMakePrimary(address: Address) {
        setIsBusy(true)
        try {
            await api.put(`${ADDRESSES_URL}/${address.uuid}`, { ...address, primary: true })
            await reload()
            toast.success("Your primary address is changed.", { id: "account" })
        } catch (error) {
            showError(error)
        } finally {
            setIsBusy(false)
        }
    }

    async function handleDelete() {
        if (!deleting) return
        setIsBusy(true)
        try {
            await api.delete(`${ADDRESSES_URL}/${deleting.uuid}`)
            if (editing === deleting.uuid) closeEdit()
            await reload()
            toast.success("The address is deleted.", { id: "account" })
        } catch (error) {
            showError(error)
        } finally {
            setIsBusy(false)
        }
    }

    // Gets the list again, because another address may be primary now.
    async function reload() {
        const { data } = await api.get<Address[]>(ADDRESSES_URL)
        setAddresses(data)
    }

    // An ended login already shows its own message.
    function showError(error: unknown) {
        if (isLoggedIn()) toast.error(errorMessage(error), { id: "account" })
    }

    // POST adds a new address, PUT changes the one we are editing.
    async function handleSubmit(event: FormEvent) {
        event.preventDefault()
        setIsSaving(true)
        try {
            if (editing) {
                const { data } = await api.put<Address>(`${ADDRESSES_URL}/${editing}`, form)
                setAddresses((list) => list!.map((address) => (address.uuid === editing ? data : address)))
            } else {
                const { data } = await api.post<Address>(ADDRESSES_URL, form)
                setAddresses((list) => [...list!, data])
            }
            closeEdit()
            toast.success("Your address is saved.", { id: "account" })
        } catch (error) {
            showError(error)
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <div className="mx-auto grid max-w-7xl items-start gap-6 lg:grid-cols-[5fr_7fr]">
            <form onSubmit={handleSubmit} className="bg-card rounded-2xl p-5 md:p-8">
                <h2 className="text-xl font-semibold md:text-2xl">{editing ? "Edit address" : "Add an address"}</h2>
                {isFull && (
                    <p className="mt-2 text-white/80">You have {MAX_ADDRESSES} addresses. Delete one to add a new one.</p>
                )}

                <fieldset disabled={!addresses || isFull || isSaving} className="mt-6 grid gap-5">
                    <Field id="addressLine1" label="Address line 1" required>
                        <Input
                            id="addressLine1"
                            ref={firstInput}
                            autoComplete="address-line1"
                            required
                            pattern=".*\S.*"
                            maxLength={100}
                            value={form.addressLine1}
                            onChange={(event) => change("addressLine1", event.target.value)}
                            className={inputStyle}
                        />
                    </Field>
                    <Field id="addressLine2" label="Address line 2 (optional)">
                        <Input
                            id="addressLine2"
                            autoComplete="address-line2"
                            maxLength={100}
                            value={form.addressLine2}
                            onChange={(event) => change("addressLine2", event.target.value)}
                            className={inputStyle}
                        />
                    </Field>
                    <Field id="city" label="City" required>
                        <Input
                            id="city"
                            autoComplete="address-level2"
                            required
                            pattern=".*\S.*"
                            maxLength={50}
                            value={form.city}
                            onChange={(event) => change("city", event.target.value)}
                            className={inputStyle}
                        />
                    </Field>

                    <div className="mt-1 flex gap-3">
                        {editing && (
                            <button
                                type="button"
                                onClick={closeEdit}
                                className="h-13 flex-1 cursor-pointer rounded-full border font-semibold transition-colors hover:bg-white/10"
                            >
                                Cancel
                            </button>
                        )}
                        <button
                            type="submit"
                            className="bg-primary text-primary-foreground hover:bg-primary/85 h-13 flex-1 cursor-pointer rounded-full font-semibold transition-colors disabled:pointer-events-none disabled:opacity-40"
                        >
                            {isSaving ? "Saving..." : "Save"}
                        </button>
                    </div>
                </fieldset>
            </form>

            <div className="bg-card rounded-2xl p-5 md:p-8">
                <h2 className="text-xl font-semibold md:text-2xl">Saved addresses</h2>
                {failed ? (
                    <p className="mt-5 text-white/80">We couldn't load your addresses. Please refresh the page.</p>
                ) : !addresses ? (
                    <p className="mt-5 text-white/80">Loading...</p>
                ) : addresses.length === 0 ? (
                    <p className="mt-5 text-white/80">Nothing here yet. Add your first address.</p>
                ) : (
                    <ul className="mt-6 grid gap-4">
                        {addresses.map((address) => (
                            <AddressCard
                                key={address.uuid}
                                address={address}
                                disabled={isBusy || isSaving}
                                onMakePrimary={() => handleMakePrimary(address)}
                                onEdit={() => handleEdit(address)}
                                onDelete={() => setDeleting(address)}
                            />
                        ))}
                    </ul>
                )}
            </div>

            <DeleteAddressDialog address={deleting} onClose={() => setDeleting(null)} onConfirm={handleDelete} />
        </div>
    )
}

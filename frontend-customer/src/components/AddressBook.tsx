import { useEffect, useRef, useState } from "react"
import type { FormEvent } from "react"
import toast from "react-hot-toast"
import AddressCard from "@/components/AddressCard"
import Field from "@/components/Field"
import { Input } from "@/components/ui/input"
import { api, errorMessage } from "@/lib/api"
import { isLoggedIn } from "@/lib/auth-storage"
import type { Address } from "@/types/customer"

const EMPTY: Address = { addressLine1: "", addressLine2: "", city: "", primary: true }

const inputStyle = "bg-background h-12 rounded-xl px-4 md:text-base"

// The address form, and the saved addresses next to it.
export default function AddressBook() {
    // null means "still loading".
    const [addresses, setAddresses] = useState<Address[] | null>(null)
    const [failed, setFailed] = useState(false)
    const [form, setForm] = useState(EMPTY)
    const [isEditing, setIsEditing] = useState(false)
    const [isSaving, setIsSaving] = useState(false)
    const firstInput = useRef<HTMLInputElement>(null)

    // For now the backend keeps one address, and a new one would replace it.
    const isFull = !isEditing && addresses !== null && addresses.length > 0

    useEffect(() => {
        api.get<Address | null>("/api/customer/address")
            .then(({ data }) => setAddresses(data ? [data] : []))
            .catch(() => setFailed(true))
    }, [])

    // On a phone this also scrolls up to the form.
    useEffect(() => {
        if (isEditing) firstInput.current?.focus()
    }, [isEditing])

    // Copies the form and changes only one field in the copy.
    function change(field: keyof Address, value: string) {
        setForm({ ...form, [field]: value })
    }

    function handleEdit(address: Address) {
        // An open message would cover the buttons on a phone.
        toast.dismiss("account")
        setForm(address)
        setIsEditing(true)
    }

    function closeEdit() {
        setForm(EMPTY)
        setIsEditing(false)
    }

    // The backend can't delete an address yet.
    function handleDelete() {
        toast.error("You can't delete an address yet. You can edit it.", { id: "account" })
    }

    async function handleSubmit(event: FormEvent) {
        event.preventDefault()
        setIsSaving(true)
        try {
            const { data } = await api.put<Address>("/api/customer/address", form)
            setAddresses([data])
            closeEdit()
            toast.success("Your address is saved.", { id: "account" })
        } catch (error) {
            // An ended login already shows its own message.
            if (isLoggedIn()) toast.error(errorMessage(error), { id: "account" })
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <div className="mx-auto grid max-w-5xl items-start gap-6 lg:grid-cols-2">
            <form onSubmit={handleSubmit} className="bg-card rounded-2xl p-5 md:p-8">
                <h2 className="text-xl font-semibold md:text-2xl">{isEditing ? "Edit address" : "Add an address"}</h2>
                {isFull && (
                    <p className="mt-2 text-white/80">You can save one address for now. To change it, choose Edit.</p>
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
                            value={form.addressLine2 ?? ""}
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
                        {isEditing && (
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
                        {addresses.map((address, index) => (
                            <AddressCard
                                key={index}
                                address={address}
                                onEdit={() => handleEdit(address)}
                                onDelete={handleDelete}
                            />
                        ))}
                    </ul>
                )}
            </div>
        </div>
    )
}

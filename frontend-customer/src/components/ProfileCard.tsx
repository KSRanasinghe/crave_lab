import { useEffect, useState } from "react"
import type { FormEvent, ReactNode } from "react"
import toast from "react-hot-toast"
import ChangeNumberDialog from "@/components/ChangeNumberDialog"
import CodeStep from "@/components/CodeStep"
import PhoneInput from "@/components/PhoneInput"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { useSendCode } from "@/hooks/use-send-code"
import { api, errorMessage } from "@/lib/api"
import { isLoggedIn } from "@/lib/auth-storage"
import type { Profile } from "@/types/customer"

const TITLES = ["Mr", "Mrs", "Ms", "Dr"]

const inputStyle = "bg-background h-12 rounded-xl px-4 md:text-base"

export default function ProfileCard() {
    // Everything typed in the form. null means "still loading".
    const [profile, setProfile] = useState<Profile | null>(null)
    const [failed, setFailed] = useState(false)
    const [isSaving, setIsSaving] = useState(false)

    // The number in the database. A different one needs a code first.
    const [savedPhone, setSavedPhone] = useState("")
    const [isAsking, setIsAsking] = useState(false)
    const [codeSent, setCodeSent] = useState(false)
    const { sendCode, isSending, secondsLeft, startWait } = useSendCode()
    const localPhone = profile?.phone.replace("+94", "") ?? ""

    useEffect(() => {
        api.get<Profile>("/api/customer/profile")
            .then((response) => {
                setProfile(response.data)
                setSavedPhone(response.data.phone)
            })
            .catch(() => setFailed(true))
    }, [])

    // Copies the profile and changes only one field in the copy.
    function change(field: keyof Profile, value: string) {
        if (profile) setProfile({ ...profile, [field]: value })
    }

    async function handleSendCode() {
        if (await sendCode(localPhone)) setCodeSent(true)
    }

    // The code is only sent along when the number is a new one.
    async function save(code?: string) {
        const { data } = await api.put<Profile>("/api/customer/profile", { ...profile, code })
        setProfile(data)
        setSavedPhone(data.phone)
        setCodeSent(false)
        toast.success("Your details are saved.", { id: "account" })
    }

    async function handleSubmit(event: FormEvent) {
        event.preventDefault()
        if (profile?.phone !== savedPhone) {
            setIsAsking(true)
            return
        }

        setIsSaving(true)
        try {
            await save()
        } catch (error) {
            // An ended login already shows its own message.
            if (isLoggedIn()) toast.error(errorMessage(error), { id: "account" })
        } finally {
            setIsSaving(false)
        }
    }

    // A new number: its code comes before saving.
    if (codeSent) {
        return (
            <div className="bg-card rounded-2xl p-5 md:p-8">
                <div className="mx-auto max-w-md">
                    <CodeStep
                        phone={localPhone}
                        isSending={isSending}
                        secondsLeft={secondsLeft}
                        onWait={startWait}
                        onSendAgain={handleSendCode}
                        onBack={() => setCodeSent(false)}
                        onCode={save}
                    />
                </div>
            </div>
        )
    }

    return (
        <form onSubmit={handleSubmit} className="bg-card rounded-2xl p-5 md:p-8">
            <h2 className="text-xl font-semibold md:text-2xl">Your details</h2>

            {failed ? (
                <p className="mt-5 text-white/80">We couldn't load your details. Please refresh the page.</p>
            ) : (
                // Nothing can be typed while loading, saving or sending.
                <fieldset disabled={!profile || isSaving || isSending} className="mt-6 grid gap-5">
                    <div className="grid gap-x-4 gap-y-5 sm:grid-cols-[6rem_1fr_1fr]">
                        <Field id="title" label="Title" required>
                            <NativeSelect
                                id="title"
                                required
                                value={profile?.title ?? ""}
                                onChange={(event) => change("title", event.target.value)}
                                className={inputStyle}
                            >
                                <NativeSelectOption value="" disabled hidden />
                                {TITLES.map((title) => (
                                    <NativeSelectOption key={title}>{title}</NativeSelectOption>
                                ))}
                            </NativeSelect>
                        </Field>
                        <Field id="firstName" label="First name" required>
                            <Input
                                id="firstName"
                                autoComplete="given-name"
                                required
                                pattern=".*\S.*"
                                maxLength={50}
                                value={profile?.firstName ?? ""}
                                onChange={(event) => change("firstName", event.target.value)}
                                className={inputStyle}
                            />
                        </Field>
                        <Field id="lastName" label="Last name" required>
                            <Input
                                id="lastName"
                                autoComplete="family-name"
                                required
                                pattern=".*\S.*"
                                maxLength={50}
                                value={profile?.lastName ?? ""}
                                onChange={(event) => change("lastName", event.target.value)}
                                className={inputStyle}
                            />
                        </Field>
                    </div>

                    <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
                        <Field id="phone" label="Mobile number" required>
                            <PhoneInput
                                value={localPhone}
                                onChange={(phone) => change("phone", `+94${phone}`)}
                            />
                        </Field>
                        <Field id="email" label="Email (optional)">
                            <Input
                                id="email"
                                type="email"
                                autoComplete="email"
                                maxLength={255}
                                value={profile?.email ?? ""}
                                onChange={(event) => change("email", event.target.value)}
                                className={inputStyle}
                            />
                        </Field>
                    </div>

                    <button
                        type="submit"
                        className="bg-primary text-primary-foreground hover:bg-primary/85 mt-1 h-13 w-full cursor-pointer rounded-full font-semibold transition-colors disabled:pointer-events-none disabled:opacity-40"
                    >
                        {isSending ? "Sending a code..." : isSaving ? "Saving..." : "Save"}
                    </button>
                </fieldset>
            )}

            <ChangeNumberDialog
                open={isAsking}
                onOpenChange={setIsAsking}
                oldPhone={savedPhone}
                newPhone={profile?.phone ?? ""}
                onKeepOld={() => change("phone", savedPhone)}
                onConfirm={handleSendCode}
            />
        </form>
    )
}

type FieldProps = { id: string; label: string; required?: boolean; children: ReactNode }

// A label with its input below it.
function Field({ id, label, required, children }: FieldProps) {
    return (
        <div>
            <Label htmlFor={id} className="mb-2 gap-1">
                {label}
                {required && <span className="text-primary">*</span>}
            </Label>
            {children}
        </div>
    )
}

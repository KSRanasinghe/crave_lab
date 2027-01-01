import { Input } from "@/components/ui/input"
import { toLocalPhone } from "@/lib/phone"

type PhoneInputProps = { value: string; readOnly?: boolean; onChange: (phone: string) => void }

// A mobile number without the +94, which is always shown in front.
export default function PhoneInput({ value, readOnly, onChange }: PhoneInputProps) {
    return (
        <div className="relative">
            <span className="text-muted-foreground absolute inset-y-0 left-4 grid place-items-center">+94</span>
            {/* The same rule as the backend: a Sri Lankan mobile number. */}
            <Input
                id="phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                placeholder="771234567"
                required
                pattern="7[01245678](?!(\d)\1{6})\d{7}"
                title="Use a mobile number like 771234567"
                value={value}
                readOnly={readOnly}
                onChange={(event) => onChange(toLocalPhone(event.target.value))}
                className="bg-background h-12 rounded-xl pr-4 pl-14 md:text-base"
            />
        </div>
    )
}

import type { ReactNode } from "react"
import { Label } from "@/components/ui/label"

type FieldProps = { id: string; label: string; required?: boolean; children: ReactNode }

// A label with its input below it.
export default function Field({ id, label, required, children }: FieldProps) {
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

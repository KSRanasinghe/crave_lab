import { useState } from "react"
import { Input } from "@/components/ui/input"
import { isValidQuantity, MAX_QUANTITY } from "@/lib/quantity"

type QuantityInputProps = {
    label: string
    value: number
    onChange: (quantity: number) => void
    disabled?: boolean
}

// Gives 0 for an empty or wrong quantity, so the form can refuse to save it.
export default function QuantityInput({ label, value, onChange, disabled }: QuantityInputProps) {
    const [typed, setTyped] = useState("")

    return (
        <Input
            type="number"
            aria-label={label}
            aria-invalid={!isValidQuantity(value)}
            min={1}
            max={MAX_QUANTITY}
            // Keep showing what was typed, unless the quantity was changed elsewhere.
            value={toQuantity(typed) === value ? typed : value}
            onChange={(e) => {
                setTyped(e.target.value)
                onChange(toQuantity(e.target.value))
            }}
            disabled={disabled}
            className="w-18"
        />
    )
}

function toQuantity(text: string) {
    return isValidQuantity(Number(text)) ? Number(text) : 0
}

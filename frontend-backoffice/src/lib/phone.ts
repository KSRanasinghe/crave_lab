// Keeps the local digits only, so a typed or pasted 077... or +9477... also works.
export function toLocalPhone(text: string) {
    let digits = text.replace(/\D/g, "")
    if (digits.length > 9) digits = digits.replace(/^94/, "")
    return digits.replace(/^0/, "").slice(0, 9)
}

export const PRICE_ERROR = "Enter a price above 0, e.g. 450 or 450.50."

// The typed price as a number, or null when it isn't a real price.
export function parsePrice(text: string): number | null {
    const price = Number(text)
    return /^\d{0,8}(\.\d{1,2})?$/.test(text) && price > 0 ? price : null
}

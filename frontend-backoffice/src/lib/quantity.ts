// Same limit as the backend.
export const MAX_QUANTITY = 100
export const QUANTITY_ERROR = `Quantity must be a whole number from 1 to ${MAX_QUANTITY}.`

export function isValidQuantity(quantity: number) {
    return Number.isInteger(quantity) && quantity >= 1 && quantity <= MAX_QUANTITY
}

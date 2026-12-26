// 3990 becomes "Rs. 3,990" and 450.5 becomes "Rs. 450.50".
export function formatPrice(price: number) {
    const decimals = Number.isInteger(price) ? 0 : 2
    return `Rs. ${price.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`
}

// Asks Cloudinary for a smaller copy of the photo, so it loads faster.
export function resizePhoto(url: string, width: number) {
    return url.replace("/image/upload/", `/image/upload/f_auto,q_auto,w_${width}/`)
}

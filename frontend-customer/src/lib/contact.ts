// Sample details. Change them here, and every page that shows them changes too.
export const CONTACT = {
    address: "123 Sample Street, Colombo 03",
    phone: "011 000 0000",
    email: "hello@example.com",
    hours: "9.00 AM to 11.00 PM",
    // The place of the pin on the map.
    latitude: 6.9055,
    longitude: 79.8521,
}

const { latitude, longitude } = CONTACT

export const PHONE_LINK = `tel:${CONTACT.phone.replaceAll(" ", "")}`

export const EMAIL_LINK = `mailto:${CONTACT.email}`

// Opens the place in Google Maps.
export const MAP_LINK = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`

// The free OpenStreetMap map, with the pin's place in the middle.
export const MAP_EMBED = `https://www.openstreetmap.org/export/embed.html?layer=mapnik&bbox=${[
    longitude - 0.004,
    latitude - 0.002,
    longitude + 0.004,
    latitude + 0.002,
].join(",")}`

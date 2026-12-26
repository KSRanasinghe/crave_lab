// Sample details. Change them here, and every page that shows them changes too.
export const CONTACT = {
    address: "27 Lab Lane, Gampaha",
    phone: "033 012 3456",
    email: "hello@cravelab.lk",
    hours: "9.00 AM to 11.00 PM",
    // The place of the pin on the map.
    latitude: 7.0917,
    longitude: 79.9999,
}

const { latitude, longitude } = CONTACT

export const PHONE_LINK = `tel:${CONTACT.phone.replaceAll(" ", "")}`

export const EMAIL_LINK = `mailto:${CONTACT.email}`

// Opens the place in Google Maps.
export const MAP_LINK = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`

// The free Google map with a pin. "t=h" is the satellite view with road names.
export const MAP_EMBED = `https://maps.google.com/maps?q=${latitude},${longitude}&t=h&z=17&output=embed`

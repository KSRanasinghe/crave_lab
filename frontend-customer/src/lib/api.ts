import axios from "axios"

// Every call to the backend starts from this address.
export const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
})

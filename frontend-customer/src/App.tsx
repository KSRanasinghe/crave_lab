import { Toaster } from "react-hot-toast"
import { createBrowserRouter } from "react-router"
import { RouterProvider } from "react-router/dom"
import Layout from "./components/Layout"
import Home from "./pages/Home"
import NotFound from "./pages/NotFound"

const router = createBrowserRouter([
    {
        element: <Layout />,
        children: [
            { path: "/", element: <Home /> },
            { path: "*", element: <NotFound /> },
        ],
    },
])

const toastOptions = {
    style: { background: "var(--card)", color: "var(--foreground)", border: "1px solid var(--border)" },
}

function App() {
    return (
        <>
            <Toaster position="bottom-center" containerStyle={{ bottom: 100 }} toastOptions={toastOptions} />
            <RouterProvider router={router} />
        </>
    )
}

export default App

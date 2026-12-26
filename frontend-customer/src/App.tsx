import { Toaster } from "react-hot-toast"
import { createBrowserRouter } from "react-router"
import { RouterProvider } from "react-router/dom"
import Layout from "./components/Layout"
import About from "./pages/About"
import Contact from "./pages/Contact"
import Home from "./pages/Home"
import Menu from "./pages/Menu"
import NotFound from "./pages/NotFound"

const router = createBrowserRouter([
    {
        element: <Layout />,
        children: [
            { path: "/", element: <Home /> },
            { path: "/menu", element: <Menu /> },
            { path: "/about", element: <About /> },
            { path: "/contact", element: <Contact /> },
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

import { Toaster } from "react-hot-toast"
import { createBrowserRouter } from "react-router"
import { RouterProvider } from "react-router/dom"
import Layout from "./components/Layout"
import About from "./pages/About"
import Addresses from "./pages/Addresses"
import Cart from "./pages/Cart"
import Contact from "./pages/Contact"
import Home from "./pages/Home"
import Login from "./pages/Login"
import Menu from "./pages/Menu"
import NotFound from "./pages/NotFound"
import Profile from "./pages/Profile"
import Terms from "./pages/Terms"

const router = createBrowserRouter([
    {
        element: <Layout />,
        children: [
            { path: "/", element: <Home /> },
            { path: "/menu", element: <Menu /> },
            { path: "/about", element: <About /> },
            { path: "/contact", element: <Contact /> },
            { path: "/terms", element: <Terms /> },
            { path: "/cart", element: <Cart /> },
            { path: "/login", element: <Login /> },
            { path: "/profile", element: <Profile /> },
            { path: "/addresses", element: <Addresses /> },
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

import { Toaster } from 'react-hot-toast'
import { createBrowserRouter } from "react-router"
import { RouterProvider } from "react-router/dom"
import Home from './pages/Home'

// Just the skeleton route for now - real routes (menu, cart, checkout, etc.)
// get added in their own feature branches
const router = createBrowserRouter([
    { path: "/", element: <Home /> },
])

function App() {
    return (
        <>
            <Toaster position='top-center' />
            <RouterProvider router={router} />
        </>
    )
}

export default App

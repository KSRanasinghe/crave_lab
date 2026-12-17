import { Toaster } from 'react-hot-toast'
import { createBrowserRouter } from "react-router"
import { RouterProvider } from "react-router/dom"
import Home from './pages/Home'
import Login from './pages/Login'
import ProtectedRoute from './components/ProtectedRoute'
import GuestRoute from './components/GuestRoute'
import { AuthProvider } from './context/AuthContext'

// More routes (dashboard, orders, etc.) get added in their own feature branches
const router = createBrowserRouter([
    {
        element: <GuestRoute />,
        children: [{ path: "/login", element: <Login /> }],
    },
    {
        element: <ProtectedRoute />,
        children: [{ path: "/", element: <Home /> }],
    },
])

function App() {
    return (
        <AuthProvider>
            <Toaster position='top-right' />
            <RouterProvider router={router} />
        </AuthProvider>
    )
}

export default App

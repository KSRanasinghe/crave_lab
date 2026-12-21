import { Toaster } from 'react-hot-toast'
import { createBrowserRouter, Navigate } from "react-router"
import { RouterProvider } from "react-router/dom"
import Home from './pages/Home'
import Login from './pages/Login'
import Accounts from './pages/Accounts'
import SettingsPage from './pages/Settings'
import ActivityLog from './pages/ActivityLog'
import Menu from './pages/Menu'
import Promotions from './pages/Promotions'
import Orders from './pages/Orders'
import Stock from './pages/Stock'
import ComingSoon from './pages/ComingSoon'
import ProtectedRoute from './components/ProtectedRoute'
import GuestRoute from './components/GuestRoute'
import RoleRoute from './components/RoleRoute'
import Layout from './components/Layout'
import { AuthProvider } from './context/AuthContext'
import { TooltipProvider } from '@/components/ui/tooltip'

// The actual screens for most of these routes aren't built yet (#38-40) -
// ComingSoon is a placeholder so the nav/routing can be wired up now.
const router = createBrowserRouter([
    {
        element: <GuestRoute />,
        children: [{ path: "/login", element: <Login /> }],
    },
    {
        element: <ProtectedRoute />,
        children: [
            {
                element: <Layout />,
                children: [
                    { path: "/", element: <Home /> },
                    { path: "/orders", element: <Orders /> },
                    {
                        element: <RoleRoute allow={["SUPER_ADMIN"]} />,
                        children: [
                            { path: "/revenue", element: <ComingSoon title="Revenue" /> },
                            { path: "/menu", element: <Menu /> },
                            { path: "/promotions", element: <Promotions /> },
                            { path: "/accounts", element: <Accounts /> },
                            { path: "/activity-log", element: <ActivityLog /> },
                            { path: "/settings", element: <SettingsPage /> },
                        ],
                    },
                    {
                        element: <RoleRoute allow={["KITCHEN"]} />,
                        children: [{ path: "/stock", element: <Stock /> }],
                    },
                ],
            },
        ],
    },
    // Any unknown URL just bounces to "/" - ProtectedRoute/GuestRoute then
    // sort out whether that means the real home page or the login page.
    { path: "*", element: <Navigate to="/" replace /> },
])

function App() {
    return (
        <AuthProvider>
            <TooltipProvider>
                <Toaster position='top-right' />
                <RouterProvider router={router} />
            </TooltipProvider>
        </AuthProvider>
    )
}

export default App

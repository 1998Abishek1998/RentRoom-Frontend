import { createBrowserRouter, Navigate } from "react-router-dom";
import AppLayout from "../layouts/app-layout/AppLayout";
import ProtectedRoute from "./ProtectedRoute";

// Each page is its own chunk, loaded when its route is first visited
const router = createBrowserRouter([
    {
        element: <AppLayout />,
        children: [
            { path: '/', element: <Navigate to="/rooms" replace /> },
            { path: '/login', lazy: () => import('../pages/Auth/Login').then(m => ({ Component: m.default })) },
            { path: '/signup', lazy: () => import('../pages/Auth/Signup').then(m => ({ Component: m.default })) },
            {
                element: <ProtectedRoute />,
                children: [
                    { path: '/rooms/new', lazy: () => import('../pages/Rooms/CreateRoom').then(m => ({ Component: m.default })) },
                ],
            },
            {
                lazy: () => import('../layouts/AntdLayout').then(m => ({ Component: m.default })),
                children: [
                    { path: '/rooms', lazy: () => import('../pages/Rooms/Rooms').then(m => ({ Component: m.default })) },
                    {
                        element: <ProtectedRoute />,
                        children: [
                            { path: '/rooms/:roomId', lazy: () => import('../pages/Rooms/RoomDetail').then(m => ({ Component: m.default })) },
                        ],
                    },
                ],
            },
            { path: '*', element: <Navigate to="/rooms" replace /> },
        ],
    },
])

export default router

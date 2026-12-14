import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "../layouts/app-layout/AppLayout";
import ProtectedRoute from "./ProtectedRoute";

// Each page is its own chunk, loaded when its route is first visited.
// Declarative routes, not createBrowserRouter: the data router costs ~16 KB gzipped on /login, which has a 100 KB budget.
const Login = lazy(() => import('../pages/Auth/Login'))
const Signup = lazy(() => import('../pages/Auth/Signup'))
const CreateRoom = lazy(() => import('../pages/Rooms/CreateRoom'))
const AntdLayout = lazy(() => import('../layouts/AntdLayout'))
const Rooms = lazy(() => import('../pages/Rooms/Rooms'))
const RoomDetail = lazy(() => import('../pages/Rooms/RoomDetail'))

const AppRoutes = () => (
    <BrowserRouter>
        <Suspense>
            <Routes>
                <Route element={<AppLayout />}>
                    <Route path="/" element={<Navigate to="/rooms" replace />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/signup" element={<Signup />} />
                    <Route element={<ProtectedRoute />}>
                        <Route path="/rooms/new" element={<CreateRoom />} />
                    </Route>
                    <Route element={<AntdLayout />}>
                        <Route path="/rooms" element={<Rooms />} />
                    </Route>
                    {/* Checked before AntdLayout, so logged-out visitors are redirected without downloading antd */}
                    <Route element={<ProtectedRoute />}>
                        <Route element={<AntdLayout />}>
                            <Route path="/rooms/:roomId" element={<RoomDetail />} />
                        </Route>
                    </Route>
                    <Route path="*" element={<Navigate to="/rooms" replace />} />
                </Route>
            </Routes>
        </Suspense>
    </BrowserRouter>
)

export default AppRoutes

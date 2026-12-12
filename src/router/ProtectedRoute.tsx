import { useSelector } from 'react-redux'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { RootState } from '../store'

// Renders child routes only for logged-in users; others go to /login and come back after
function ProtectedRoute() {
  const token = useSelector((state: RootState) => state.auth.token)
  const { pathname } = useLocation()
  return token ? <Outlet /> : <Navigate to="/login" replace state={{ from: pathname }} />
}

export default ProtectedRoute

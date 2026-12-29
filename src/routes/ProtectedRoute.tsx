import { Navigate, Outlet, useLocation } from "react-router-dom"
import { useAuth } from "@/features/auth/context/useAuth"
import { SessionLoadingScreen } from "@/features/auth/pages/SessionLoadingScreen"

export function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return <SessionLoadingScreen />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet />
}

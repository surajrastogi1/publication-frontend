import { Navigate, Outlet } from "react-router-dom"
import { useAuth } from "@/features/auth/context/useAuth"
import { SessionLoadingScreen } from "@/features/auth/pages/SessionLoadingScreen"

export function PublicOnlyRoute() {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return <SessionLoadingScreen />
  }

  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <Outlet />
}

import { useCallback } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { useAuth } from "@/features/auth/context/useAuth"

export function useSignOut() {
  const { logout } = useAuth()
  const navigate = useNavigate()

  return useCallback(async () => {
    try {
      await logout()
    } catch {
      toast.error("You were signed out, but the server could not confirm the logout.")
    } finally {
      navigate("/login", { replace: true })
    }
  }, [logout, navigate])
}

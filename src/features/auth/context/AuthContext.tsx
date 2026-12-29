import {
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import { toast } from "sonner"
import {
  AUTH_SESSION_EXPIRED_EVENT,
  clearAuthTokens,
  getAccessToken,
  getRefreshToken,
  setAuthTokens,
} from "@/features/auth/services/auth-session"
import * as authService from "@/features/auth/services/auth.service"
import { AuthContext, type AuthContextValue } from "@/features/auth/context/auth-context"
import type { LoginRequest, User } from "@/features/auth/types/auth.types"

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const handleSessionExpired = (event: Event) => {
      const detail = event instanceof CustomEvent
        ? event.detail as { message?: unknown }
        : undefined

      setUser(null)
      toast.error(
        typeof detail?.message === "string"
          ? detail.message
          : "Session expired. Please sign in again."
      )
    }

    window.addEventListener(AUTH_SESSION_EXPIRED_EVENT, handleSessionExpired)
    return () => window.removeEventListener(AUTH_SESSION_EXPIRED_EVENT, handleSessionExpired)
  }, [])

  useEffect(() => {
    let isMounted = true

    const checkSession = async () => {
      if (!getAccessToken() && !getRefreshToken()) {
        if (isMounted) setIsLoading(false)
        return
      }

      try {
        const currentUser = await authService.getCurrentUser()
        if (isMounted) setUser(currentUser)
      } catch {
        const hadTokens = Boolean(getAccessToken() || getRefreshToken())
        clearAuthTokens()
        if (isMounted) {
          setUser(null)
          if (hadTokens) {
            toast.error("Unable to verify your session. Please sign in again.")
          }
        }
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }

    void checkSession()
    return () => {
      isMounted = false
    }
  }, [])

  const login = async (credentials: LoginRequest) => {
    const tokens = await authService.login(credentials)
    setAuthTokens(tokens)

    try {
      const currentUser = await authService.getCurrentUser()
      setUser(currentUser)
    } catch (error: unknown) {
      clearAuthTokens()
      setUser(null)
      throw error
    }
  }

  const logout = async () => {
    try {
      await authService.logout()
    } finally {
      clearAuthTokens()
      setUser(null)
    }
  }

  const value = useMemo<AuthContextValue>(() => ({
    user,
    isAuthenticated: user !== null,
    isLoading,
    login,
    logout,
  }), [user, isLoading])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

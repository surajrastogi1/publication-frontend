import axios from "axios"
import { getAccessToken, notifySessionExpired } from "@/features/auth/services/auth-session"

type AuthRefreshHandler = () => Promise<string>

declare module "axios" {
  interface AxiosRequestConfig {
    _skipAuthHeader?: boolean
    _skipAuthRefresh?: boolean
    _retry?: boolean
  }

  interface InternalAxiosRequestConfig {
    _skipAuthHeader?: boolean
    _skipAuthRefresh?: boolean
    _retry?: boolean
  }
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
})

let authRefreshHandler: AuthRefreshHandler | null = null

export function setAuthRefreshHandler(handler: AuthRefreshHandler) {
  authRefreshHandler = handler
}

api.interceptors.request.use((config) => {
  if (typeof FormData !== "undefined" && config.data instanceof FormData) {
    config.headers.delete("Content-Type")
  }

  const accessToken = getAccessToken()

  if (accessToken && !config._skipAuthHeader) {
    config.headers.set("Authorization", `Bearer ${accessToken}`)
  }

  return config
})

let refreshPromise: Promise<string> | null = null

api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error)) {
      return Promise.reject(error)
    }

    const request = error.config
    if (
      error.response?.status !== 401
      || !request
      || request._skipAuthRefresh
      || request._retry
      || request.url?.includes("/api/v1/auth/")
    ) {
      return Promise.reject(error)
    }

    request._retry = true

    try {
      if (!refreshPromise) {
        refreshPromise = Promise.resolve().then(() => {
          if (!authRefreshHandler) {
            throw new Error("The auth refresh handler has not been initialized.")
          }

          return authRefreshHandler()
        }).finally(() => {
            refreshPromise = null
          })
      }

      const accessToken = await refreshPromise
      request.headers.set("Authorization", `Bearer ${accessToken}`)
      return await api(request)
    } catch (refreshError: unknown) {
      const refreshRejected = axios.isAxiosError(refreshError)
        && (refreshError.response?.status === 401 || refreshError.response?.status === 403)

      notifySessionExpired(
        refreshRejected
          ? "Session expired. Please sign in again."
          : "Unable to renew your session. Please sign in again."
      )

      return Promise.reject(error)
    }
  }
)
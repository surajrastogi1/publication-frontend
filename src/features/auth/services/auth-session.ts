import type { LoginResponse } from "@/features/auth/types/auth.types"

export const AUTH_SESSION_EXPIRED_EVENT = "auth:session-expired"

// Keep JWTs in memory; use OS-backed secure storage if persistence is added for Tauri.
let accessToken: string | null = null
let refreshToken: string | null = null
let expirationNotified = false

export function getAccessToken() {
  return accessToken
}

export function getRefreshToken() {
  return refreshToken
}

export function setAuthTokens(tokens: LoginResponse) {
  accessToken = tokens.access_token
  refreshToken = tokens.refresh_token
  expirationNotified = false
}

export function clearAuthTokens() {
  accessToken = null
  refreshToken = null
}

export function notifySessionExpired(message: string) {
  if (expirationNotified) {
    return
  }

  clearAuthTokens()
  expirationNotified = true
  window.dispatchEvent(
    new CustomEvent(AUTH_SESSION_EXPIRED_EVENT, { detail: { message } })
  )
}

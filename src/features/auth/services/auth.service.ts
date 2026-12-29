import { api, setAuthRefreshHandler } from "@/lib/axios"
import {
  getRefreshToken,
  setAuthTokens,
} from "@/features/auth/services/auth-session"
import type {
  LoginRequest,
  LoginResponse,
  User,
} from "@/features/auth/types/auth.types"

const AUTH_BASE_PATH = "/auth"

export async function login(payload: LoginRequest) {
  const { data } = await api.post<LoginResponse>(
    `${AUTH_BASE_PATH}/login`,
    payload,
    { _skipAuthHeader: true, _skipAuthRefresh: true }
  )

  return data
}

export async function logout() {
  await api.post<{ message: string }>(
    `${AUTH_BASE_PATH}/logout`,
    undefined,
    { _skipAuthRefresh: true }
  )
}

export async function refreshToken() {
  const storedRefreshToken = getRefreshToken()

  if (!storedRefreshToken) {
    throw new Error("No refresh token is available.")
  }

  const { data } = await api.post<LoginResponse>(
    `${AUTH_BASE_PATH}/refresh`,
    { refresh_token: storedRefreshToken },
    { _skipAuthHeader: true, _skipAuthRefresh: true }
  )

  setAuthTokens(data)
  return data.access_token
}

setAuthRefreshHandler(refreshToken)

export async function getCurrentUser() {
  const { data } = await api.get<User>(`${AUTH_BASE_PATH}/me`)
  return data
}

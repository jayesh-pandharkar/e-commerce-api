import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import * as authApi from '../api/authApi'
import {
  ApiError,
  setUnauthorizedHandler,
  TOKEN_STORAGE_KEY,
} from '../api/client'
import type {
  LoginRequest,
  RegisterRequest,
  Role,
  UserResponse,
} from '../types/api'
import { decodeJwt, getTokenRemainingMs, isTokenExpired } from '../utils/jwt'

// Maximum safe delay for window.setTimeout (32-bit signed integer)
const MAX_TIMEOUT_MS = 2_147_483_647

interface AuthState {
  token: string | null
  email: string | null
  role: Role | null
  isLoading: boolean
}

export interface AuthContextValue extends AuthState {
  isAuthenticated: boolean
  isAdmin: boolean
  login: (payload: LoginRequest) => Promise<void>
  register: (payload: RegisterRequest) => Promise<UserResponse>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

const EMPTY_AUTH_STATE: AuthState = {
  token: null,
  email: null,
  role: null,
  isLoading: false,
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    token: null,
    email: null,
    role: null,
    isLoading: true,
  })

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    setState(EMPTY_AUTH_STATE)
  }, [])

  const applyToken = useCallback((jwt: string): boolean => {
    const payload = decodeJwt(jwt)
    if (!payload || isTokenExpired(jwt)) {
      localStorage.removeItem(TOKEN_STORAGE_KEY)
      setState(EMPTY_AUTH_STATE)
      return false
    }

    localStorage.setItem(TOKEN_STORAGE_KEY, jwt)
    setState({
      token: jwt,
      email: payload.sub,
      role: payload.role,
      isLoading: false,
    })
    return true
  }, [])

  // Restore and validate any existing JWT from localStorage on initial load.
  useEffect(() => {
    let cancelled = false

    async function restoreSession() {
      const savedToken = localStorage.getItem(TOKEN_STORAGE_KEY)
      if (!savedToken) {
        if (!cancelled) setState(EMPTY_AUTH_STATE)
        return
      }

      const payload = decodeJwt(savedToken)
      if (!payload || isTokenExpired(savedToken)) {
        localStorage.removeItem(TOKEN_STORAGE_KEY)
        if (!cancelled) setState(EMPTY_AUTH_STATE)
        return
      }

      try {
        // /api/users/me returns plain text and is allowed for any authenticated role.
        // A 401 or 403 here specifically means the stored token itself was rejected.
        await authApi.getMe()
        if (!cancelled) {
          setState({
            token: savedToken,
            email: payload.sub,
            role: payload.role,
            isLoading: false,
          })
        }
      } catch (err) {
        if (cancelled) return

        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          localStorage.removeItem(TOKEN_STORAGE_KEY)
          setState(EMPTY_AUTH_STATE)
          return
        }

        // Keep a non-expired session if the backend is temporarily unreachable
        setState({
          token: savedToken,
          email: payload.sub,
          role: payload.role,
          isLoading: false,
        })
      }
    }

    void restoreSession()

    return () => {
      cancelled = true
    }
  }, [])

  // Subscribe to HTTP 401 responses from client.ts (never fires on 403 permission errors).
  useEffect(() => {
    setUnauthorizedHandler(clearSession)
    return () => {
      setUnauthorizedHandler(null)
    }
  }, [clearSession])

  // Proactively clear the session when the stored JWT reaches its expiration time.
  useEffect(() => {
    if (!state.token) return

    const remainingMs = getTokenRemainingMs(state.token)
    if (remainingMs <= 0) {
      clearSession()
      return
    }

    const delay = Math.min(remainingMs, MAX_TIMEOUT_MS)
    const timerId = window.setTimeout(() => {
      if (state.token && isTokenExpired(state.token)) {
        clearSession()
      }
    }, delay)

    return () => {
      window.clearTimeout(timerId)
    }
  }, [state.token, clearSession])

  const login = useCallback(
    async (payload: LoginRequest): Promise<void> => {
      const response = await authApi.login(payload)
      const applied = applyToken(response.token)
      if (!applied) {
        throw new Error('Received an invalid or expired authentication token.')
      }
    },
    [applyToken],
  )

  const register = useCallback(
    async (payload: RegisterRequest): Promise<UserResponse> => {
      return authApi.register(payload)
    },
    [],
  )

  const logout = useCallback(() => {
    clearSession()
  }, [clearSession])

  const value = useMemo<AuthContextValue>(() => {
    const isAuthenticated =
      state.token !== null && state.email !== null && state.role !== null
    const isAdmin = isAuthenticated && state.role === 'ADMIN'

    return {
      ...state,
      isAuthenticated,
      isAdmin,
      login,
      register,
      logout,
    }
  }, [state, login, register, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider.')
  }
  return context
}

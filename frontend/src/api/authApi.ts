import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  UserResponse,
} from '../types/api'
import { apiRequest } from './client'

/** POST /api/auth/register — Public. Always creates a USER account. */
export function register(payload: RegisterRequest): Promise<UserResponse> {
  return apiRequest<UserResponse>('/api/auth/register', {
    method: 'POST',
    body: payload,
    auth: false,
  })
}

/** POST /api/auth/login — Public. Returns { token, tokenType }. */
export function login(payload: LoginRequest): Promise<LoginResponse> {
  return apiRequest<LoginResponse>('/api/auth/login', {
    method: 'POST',
    body: payload,
    auth: false,
  })
}

/**
 * GET /api/users/me — Authenticated.
 * Backend returns plain text ("Authenticated user: <email>"), not JSON.
 */
export function getMe(): Promise<string> {
  return apiRequest<string>('/api/users/me', {
    method: 'GET',
    responseType: 'text',
  })
}

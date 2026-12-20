import type { CategoryRequest, CategoryResponse } from '../types/api'
import { apiRequest } from './client'

/** GET /api/categories — Authenticated. */
export function getCategories(): Promise<CategoryResponse[]> {
  return apiRequest<CategoryResponse[]>('/api/categories')
}

/** GET /api/categories/{id} — Authenticated. */
export function getCategoryById(id: number): Promise<CategoryResponse> {
  return apiRequest<CategoryResponse>(`/api/categories/${id}`)
}

/** POST /api/categories — ADMIN only. */
export function createCategory(payload: CategoryRequest): Promise<CategoryResponse> {
  return apiRequest<CategoryResponse>('/api/categories', {
    method: 'POST',
    body: payload,
  })
}

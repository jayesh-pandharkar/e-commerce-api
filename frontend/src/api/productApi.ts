import type { ProductRequest, ProductResponse } from '../types/api'
import { apiRequest } from './client'

/** GET /api/products — Authenticated. */
export function getProducts(): Promise<ProductResponse[]> {
  return apiRequest<ProductResponse[]>('/api/products')
}

/** GET /api/products/{id} — Authenticated. */
export function getProductById(id: number): Promise<ProductResponse> {
  return apiRequest<ProductResponse>(`/api/products/${id}`)
}

/** GET /api/products/category/{categoryId} — Authenticated. */
export function getProductsByCategory(categoryId: number): Promise<ProductResponse[]> {
  return apiRequest<ProductResponse[]>(`/api/products/category/${categoryId}`)
}

/** POST /api/products — ADMIN only. */
export function createProduct(payload: ProductRequest): Promise<ProductResponse> {
  return apiRequest<ProductResponse>('/api/products', {
    method: 'POST',
    body: payload,
  })
}

/** PUT /api/products/{id} — ADMIN only. */
export function updateProduct(
  id: number,
  payload: ProductRequest,
): Promise<ProductResponse> {
  return apiRequest<ProductResponse>(`/api/products/${id}`, {
    method: 'PUT',
    body: payload,
  })
}

/** DELETE /api/products/{id} — ADMIN only. Returns 204 No Content. */
export function deleteProduct(id: number): Promise<void> {
  return apiRequest<void>(`/api/products/${id}`, {
    method: 'DELETE',
    responseType: 'void',
  })
}

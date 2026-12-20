import type { OrderResponse } from '../types/api'
import { apiRequest } from './client'

/**
 * POST /api/orders — Authenticated. No request body.
 * Converts the current user's cart into an order server-side.
 */
export function placeOrder(): Promise<OrderResponse> {
  return apiRequest<OrderResponse>('/api/orders', {
    method: 'POST',
  })
}

/** GET /api/orders — Authenticated. Returns current user's orders (newest first). */
export function getMyOrders(): Promise<OrderResponse[]> {
  return apiRequest<OrderResponse[]>('/api/orders')
}

/** GET /api/orders/{id} — Authenticated (owner only). */
export function getOrderById(id: number): Promise<OrderResponse> {
  return apiRequest<OrderResponse>(`/api/orders/${id}`)
}

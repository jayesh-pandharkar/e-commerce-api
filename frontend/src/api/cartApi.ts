import type {
  AddToCartRequest,
  CartResponse,
  UpdateCartItemRequest,
} from '../types/api'
import { apiRequest } from './client'

/** GET /api/cart — Authenticated. Returns the current user's cart. */
export function getCart(): Promise<CartResponse> {
  return apiRequest<CartResponse>('/api/cart')
}

/** POST /api/cart/items — Authenticated. Adds an item and returns updated cart. */
export function addCartItem(payload: AddToCartRequest): Promise<CartResponse> {
  return apiRequest<CartResponse>('/api/cart/items', {
    method: 'POST',
    body: payload,
  })
}

/** PUT /api/cart/items/{productId} — Authenticated. Updates item quantity. */
export function updateCartItem(
  productId: number,
  payload: UpdateCartItemRequest,
): Promise<CartResponse> {
  return apiRequest<CartResponse>(`/api/cart/items/${productId}`, {
    method: 'PUT',
    body: payload,
  })
}

/** DELETE /api/cart/items/{productId} — Authenticated. Returns 204 No Content. */
export function removeCartItem(productId: number): Promise<void> {
  return apiRequest<void>(`/api/cart/items/${productId}`, {
    method: 'DELETE',
    responseType: 'void',
  })
}

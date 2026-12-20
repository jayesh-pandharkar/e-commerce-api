/**
 * TypeScript interfaces and type aliases matching the exact Spring Boot DTOs
 * and enums verified from the backend source code.
 */

export type Role = 'USER' | 'ADMIN'

export type OrderStatus = 'PLACED' | 'CONFIRMED' | 'CANCELLED'

/**
 * Claims written by JwtService.generateToken(User).
 * Used on the client only for UI/navigation; backend remains authoritative.
 */
export interface JwtPayload {
  sub: string
  role: Role
  iat: number
  exp: number
}

/** Matches com.jayesh.ecommerce_api.exception.ErrorResponse */
export interface ErrorResponse {
  timestamp: string
  status: number
  error: string
  message: string
  path: string
}

/** Matches com.jayesh.ecommerce_api.dto.RegisterRequest */
export interface RegisterRequest {
  name: string
  email: string
  password: string
}

/** Matches com.jayesh.ecommerce_api.dto.LoginRequest */
export interface LoginRequest {
  email: string
  password: string
}

/** Matches com.jayesh.ecommerce_api.dto.LoginResponse */
export interface LoginResponse {
  token: string
  tokenType: string
}

/** Matches com.jayesh.ecommerce_api.dto.UserResponse */
export interface UserResponse {
  id: number
  name: string
  email: string
  role: Role
}

/** Matches com.jayesh.ecommerce_api.dto.CategoryRequest */
export interface CategoryRequest {
  name: string
}

/** Matches com.jayesh.ecommerce_api.dto.CategoryResponse */
export interface CategoryResponse {
  id: number
  name: string
}

/** Matches com.jayesh.ecommerce_api.dto.ProductRequest */
export interface ProductRequest {
  name: string
  description?: string
  price: number
  stock: number
  categoryId: number
}

/** Matches com.jayesh.ecommerce_api.dto.ProductResponse */
export interface ProductResponse {
  id: number
  name: string
  description: string | null
  price: number
  stock: number
  categoryId: number
  categoryName: string
}

/** Matches com.jayesh.ecommerce_api.dto.AddToCartRequest */
export interface AddToCartRequest {
  productId: number
  quantity: number
}

/** Matches com.jayesh.ecommerce_api.dto.UpdateCartItemRequest */
export interface UpdateCartItemRequest {
  quantity: number
}

/** Matches com.jayesh.ecommerce_api.dto.CartItemResponse */
export interface CartItemResponse {
  productId: number
  productName: string
  price: number
  quantity: number
  subtotal: number
}

/** Matches com.jayesh.ecommerce_api.dto.CartResponse */
export interface CartResponse {
  cartId: number
  userId: number
  items: CartItemResponse[]
  total: number
}

/** Matches com.jayesh.ecommerce_api.dto.OrderItemResponse */
export interface OrderItemResponse {
  productId: number
  productName: string
  price: number
  quantity: number
  subtotal: number
}

/** Matches com.jayesh.ecommerce_api.dto.OrderResponse */
export interface OrderResponse {
  orderId: number
  userId: number
  totalAmount: number
  status: OrderStatus
  createdAt: string
  items: OrderItemResponse[]
}

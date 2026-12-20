import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getCart, removeCartItem, updateCartItem } from '../api/cartApi'
import { ApiError } from '../api/client'
import { placeOrder } from '../api/orderApi'
import type { CartResponse } from '../types/api'
import { formatINR } from '../utils/currency'

export function CartPage() {
  const navigate = useNavigate()
  const [cart, setCart] = useState<CartResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [busyProductId, setBusyProductId] = useState<number | null>(null)
  const [placingOrder, setPlacingOrder] = useState(false)
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function loadCart() {
      setLoading(true)
      setError(null)
      try {
        const data = await getCart()
        if (!cancelled) {
          setCart(data)
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiError || err instanceof Error
              ? err.message
              : 'Unable to load your cart.',
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void loadCart()
    return () => {
      cancelled = true
    }
  }, [retryCount])

  async function handleQuantityChange(productId: number, nextQuantity: number) {
    if (nextQuantity < 1) return
    setBusyProductId(productId)
    setActionError(null)
    try {
      const updated = await updateCartItem(productId, { quantity: nextQuantity })
      setCart(updated)
    } catch (err) {
      setActionError(
        err instanceof ApiError || err instanceof Error
          ? err.message
          : 'Unable to update item quantity.',
      )
    } finally {
      setBusyProductId(null)
    }
  }

  async function handleRemove(productId: number) {
    setBusyProductId(productId)
    setActionError(null)
    try {
      await removeCartItem(productId)
      const updated = await getCart()
      setCart(updated)
    } catch (err) {
      setActionError(
        err instanceof ApiError || err instanceof Error
          ? err.message
          : 'Unable to remove item from cart.',
      )
    } finally {
      setBusyProductId(null)
    }
  }

  async function handlePlaceOrder() {
    if (!cart || cart.items.length === 0) return
    setPlacingOrder(true)
    setActionError(null)
    try {
      const order = await placeOrder()
      navigate(`/orders/${order.orderId}`, { state: { justPlaced: true } })
    } catch (err) {
      setActionError(
        err instanceof ApiError || err instanceof Error
          ? err.message
          : 'Unable to place order. Please try again.',
      )
      setPlacingOrder(false)
    }
  }

  const itemCount = cart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0

  return (
    <section className="catalog-section">
      <div className="container">
        <div className="catalog-header">
          <div>
            <span className="badge badge--accent">Cart</span>
            <h1 className="catalog-header__title">Shopping Cart</h1>
            <p className="catalog-header__subtitle">
              Review your items, adjust quantities, and place your order.
            </p>
          </div>
          {!loading && !error && cart && cart.items.length > 0 && (
            <span className="catalog-count">
              {itemCount} {itemCount === 1 ? 'item' : 'items'}
            </span>
          )}
        </div>

        {actionError && (
          <div className="alert alert--error inline-alert" role="alert" style={{ marginBottom: '1.25rem' }}>
            <span>{actionError}</span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setActionError(null)}
            >
              Dismiss
            </button>
          </div>
        )}

        {loading && (
          <div className="card detail-card" role="status" aria-live="polite">
            <div className="skeleton skeleton--title" />
            <div className="skeleton skeleton--line" />
            <div className="skeleton skeleton--line skeleton--short" />
          </div>
        )}

        {!loading && error && (
          <div className="card state-card state-card--wide" role="alert">
            <span className="badge badge--error">Error</span>
            <h2 className="state-card__title">Could not load cart</h2>
            <p className="state-card__desc">{error}</p>
            <div className="state-card__actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setRetryCount((c) => c + 1)}
              >
                Try again
              </button>
            </div>
          </div>
        )}

        {!loading && !error && cart && cart.items.length === 0 && (
          <div className="card state-card state-card--wide">
            <span className="badge badge--accent">Empty</span>
            <h2 className="state-card__title">Your cart is empty</h2>
            <p className="state-card__desc">
              Browse the catalog and add products to your cart before checking out.
            </p>
            <div className="state-card__actions">
              <Link to="/products" className="btn btn-primary">
                Browse products
              </Link>
              <Link to="/orders" className="btn btn-secondary">
                View my orders
              </Link>
            </div>
          </div>
        )}

        {!loading && !error && cart && cart.items.length > 0 && (
          <div className="cart-layout">
            <div className="cart-list">
              {cart.items.map((item) => {
                const isBusy = busyProductId === item.productId || placingOrder
                return (
                  <article key={item.productId} className="card cart-item">
                    <div className="cart-item__info">
                      <Link
                        to={`/products/${item.productId}`}
                        className="cart-item__title"
                      >
                        {item.productName}
                      </Link>
                      <span className="cart-item__unit">
                        {formatINR(item.price)} each
                      </span>
                    </div>

                    <div className="cart-item__controls">
                      <div className="qty-control" aria-label={`Quantity for ${item.productName}`}>
                        <button
                          type="button"
                          className="qty-control__btn"
                          onClick={() => void handleQuantityChange(item.productId, item.quantity - 1)}
                          disabled={isBusy || item.quantity <= 1}
                          aria-label={`Decrease quantity for ${item.productName}`}
                        >
                          −
                        </button>
                        <span className="qty-control__value" aria-live="polite">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          className="qty-control__btn"
                          onClick={() => void handleQuantityChange(item.productId, item.quantity + 1)}
                          disabled={isBusy}
                          aria-label={`Increase quantity for ${item.productName}`}
                        >
                          +
                        </button>
                      </div>

                      <div className="cart-item__subtotal">
                        {formatINR(item.subtotal)}
                      </div>

                      <button
                        type="button"
                        className="btn btn-secondary btn-sm btn-danger-outline"
                        onClick={() => void handleRemove(item.productId)}
                        disabled={isBusy}
                      >
                        Remove
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>

            <aside className="card cart-summary">
              <h2 className="cart-summary__title">Order Summary</h2>
              <dl className="cart-summary__rows">
                <div className="cart-summary__row">
                  <dt>Items ({itemCount})</dt>
                  <dd>{formatINR(cart.total)}</dd>
                </div>
                <div className="cart-summary__row cart-summary__row--total">
                  <dt>Total</dt>
                  <dd>{formatINR(cart.total)}</dd>
                </div>
              </dl>
              <button
                type="button"
                className="btn btn-primary btn-block"
                onClick={() => void handlePlaceOrder()}
                disabled={placingOrder || busyProductId !== null}
              >
                {placingOrder ? 'Placing order…' : 'Place order'}
              </button>
              <Link to="/products" className="btn btn-secondary btn-block">
                Continue shopping
              </Link>
              <p className="cart-summary__note">
                Stock is validated and decremented server-side when your order is placed.
              </p>
            </aside>
          </div>
        )}
      </div>
    </section>
  )
}

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ApiError } from '../api/client'
import { getMyOrders } from '../api/orderApi'
import type { OrderResponse, OrderStatus } from '../types/api'
import { formatINR } from '../utils/currency'

function getStatusBadgeClass(status: OrderStatus): string {
  switch (status) {
    case 'CONFIRMED':
      return 'badge badge--success'
    case 'CANCELLED':
      return 'badge badge--error'
    case 'PLACED':
    default:
      return 'badge badge--warning'
  }
}

function formatDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

export function OrdersPage() {
  const [orders, setOrders] = useState<OrderResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function loadOrders() {
      setLoading(true)
      setError(null)
      try {
        const data = await getMyOrders()
        if (!cancelled) {
          setOrders(data)
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiError || err instanceof Error
              ? err.message
              : 'Unable to load your orders.',
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void loadOrders()
    return () => {
      cancelled = true
    }
  }, [retryCount])

  return (
    <section className="catalog-section">
      <div className="container">
        <div className="catalog-header">
          <div>
            <span className="badge badge--accent">Orders</span>
            <h1 className="catalog-header__title">My Orders</h1>
            <p className="catalog-header__subtitle">
              Track your placed orders, statuses, and order totals.
            </p>
          </div>
          {!loading && !error && orders.length > 0 && (
            <span className="catalog-count">
              {orders.length} {orders.length === 1 ? 'order' : 'orders'}
            </span>
          )}
        </div>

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
            <h2 className="state-card__title">Could not load orders</h2>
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

        {!loading && !error && orders.length === 0 && (
          <div className="card state-card state-card--wide">
            <span className="badge badge--accent">No orders yet</span>
            <h2 className="state-card__title">You haven&apos;t placed any orders</h2>
            <p className="state-card__desc">
              Add products to your cart and place an order to see it listed here.
            </p>
            <div className="state-card__actions">
              <Link to="/products" className="btn btn-primary">
                Browse products
              </Link>
              <Link to="/cart" className="btn btn-secondary">
                Go to cart
              </Link>
            </div>
          </div>
        )}

        {!loading && !error && orders.length > 0 && (
          <div className="order-list">
            {orders.map((order) => {
              const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0)
              return (
                <article key={order.orderId} className="card order-card">
                  <div className="order-card__top">
                    <div>
                      <h2 className="order-card__id">Order #{order.orderId}</h2>
                      <p className="order-card__date">{formatDate(order.createdAt)}</p>
                    </div>
                    <span className={getStatusBadgeClass(order.status)}>
                      {order.status}
                    </span>
                  </div>

                  <div className="order-card__bottom">
                    <div className="order-card__meta">
                      <span>
                        {itemCount} {itemCount === 1 ? 'item' : 'items'}
                      </span>
                      <strong className="order-card__total">
                        {formatINR(order.totalAmount)}
                      </strong>
                    </div>
                    <Link
                      to={`/orders/${order.orderId}`}
                      className="btn btn-secondary btn-sm"
                    >
                      View details
                    </Link>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}

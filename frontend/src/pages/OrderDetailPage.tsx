import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ApiError } from '../api/client'
import { getOrderById } from '../api/orderApi'
import type { OrderResponse, OrderStatus } from '../types/api'
import { formatINR } from '../utils/currency'

interface OrderLocationState {
  justPlaced?: boolean
}

function parseOrderId(value: string | undefined): number | null {
  if (!value || !/^\d+$/.test(value)) return null
  const parsed = Number(value)
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null
}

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

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>()
  const location = useLocation()
  const justPlaced = Boolean((location.state as OrderLocationState | null)?.justPlaced)
  const orderId = parseOrderId(id)

  const [order, setOrder] = useState<OrderResponse | null>(null)
  const [loading, setLoading] = useState(orderId !== null)
  const [error, setError] = useState<string | null>(
    orderId === null ? 'Invalid order ID.' : null,
  )
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    if (orderId === null) {
      setOrder(null)
      setLoading(false)
      setError('Invalid order ID.')
      return
    }

    const validId = orderId
    let cancelled = false

    async function loadOrder() {
      setLoading(true)
      setError(null)
      try {
        const data = await getOrderById(validId)
        if (!cancelled) {
          setOrder(data)
        }
      } catch (err) {
        if (!cancelled) {
          setOrder(null)
          setError(
            err instanceof ApiError || err instanceof Error
              ? err.message
              : 'Unable to load order details.',
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void loadOrder()
    return () => {
      cancelled = true
    }
  }, [orderId, retryCount])

  return (
    <section className="catalog-section">
      <div className="container">
        <div className="breadcrumb-row">
          <Link to="/orders" className="back-link">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            Back to orders
          </Link>
        </div>

        {loading && (
          <div className="card detail-card" role="status" aria-live="polite">
            <div className="skeleton skeleton--badge" />
            <div className="skeleton skeleton--detail-title" />
            <div className="skeleton skeleton--line" />
            <div className="skeleton skeleton--line skeleton--short" />
          </div>
        )}

        {!loading && error && (
          <div className="card state-card state-card--wide" role="alert">
            <span className="badge badge--error">Unavailable</span>
            <h1 className="state-card__title">Could not load order</h1>
            <p className="state-card__desc">{error}</p>
            <div className="state-card__actions">
              <Link to="/orders" className="btn btn-primary">
                View my orders
              </Link>
              {orderId !== null && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setRetryCount((c) => c + 1)}
                >
                  Try again
                </button>
              )}
            </div>
          </div>
        )}

        {!loading && !error && order && (
          <article className="card detail-card">
            {justPlaced && (
              <div className="alert alert--success" role="status">
                Order #{order.orderId} has been placed successfully! Your cart has been cleared.
              </div>
            )}

            <div className="detail-card__top">
              <span className={getStatusBadgeClass(order.status)}>
                {order.status}
              </span>
              <span className="catalog-count">
                Placed on {formatDate(order.createdAt)}
              </span>
            </div>

            <h1 className="detail-card__title">Order #{order.orderId}</h1>

            <div className="detail-card__price">{formatINR(order.totalAmount)}</div>

            <div className="detail-card__section">
              <h2 className="detail-card__label">Items</h2>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Price</th>
                      <th>Qty</th>
                      <th className="text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {order.items.map((item) => (
                      <tr key={item.productId}>
                        <td>
                          <Link to={`/products/${item.productId}`} className="text-link">
                            {item.productName}
                          </Link>
                        </td>
                        <td>{formatINR(item.price)}</td>
                        <td>{item.quantity}</td>
                        <td className="text-right">
                          <strong>{formatINR(item.subtotal)}</strong>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colSpan={3} className="text-right">
                        <strong>Total</strong>
                      </td>
                      <td className="text-right">
                        <strong>{formatINR(order.totalAmount)}</strong>
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            <div className="state-card__actions" style={{ justifyContent: 'flex-start' }}>
              <Link to="/products" className="btn btn-primary">
                Continue shopping
              </Link>
              <Link to="/orders" className="btn btn-secondary">
                All orders
              </Link>
            </div>
          </article>
        )}
      </div>
    </section>
  )
}

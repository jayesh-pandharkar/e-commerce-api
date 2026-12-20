import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { addCartItem } from '../api/cartApi'
import { ApiError } from '../api/client'
import { getProductById } from '../api/productApi'
import type { ProductResponse } from '../types/api'
import { formatINR } from '../utils/currency'

interface DetailLocationState {
  fromSearch?: string
}

function parseProductId(value: string | undefined): number | null {
  if (!value || !/^\d+$/.test(value)) return null
  const parsed = Number(value)
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null
}

function getStockStatus(stock: number): { label: string; className: string } {
  if (stock <= 0) {
    return { label: 'Out of stock', className: 'badge badge--error' }
  }
  if (stock <= 5) {
    return { label: `Low stock — ${stock} left`, className: 'badge badge--warning' }
  }
  return { label: `In stock (${stock} available)`, className: 'badge badge--success' }
}

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>()
  const location = useLocation()
  const locationState = (location.state as DetailLocationState | null) ?? null
  const backToProducts = `/products${locationState?.fromSearch ?? ''}`

  const productId = parseProductId(id)

  const [product, setProduct] = useState<ProductResponse | null>(null)
  const [loading, setLoading] = useState(productId !== null)
  const [error, setError] = useState<string | null>(
    productId === null ? 'Invalid product ID.' : null,
  )
  const [retryCount, setRetryCount] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [addingToCart, setAddingToCart] = useState(false)
  const [cartFeedback, setCartFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  async function handleAddToCart() {
    if (!product || product.stock <= 0) return
    const qty = Math.max(1, Math.min(quantity, product.stock))
    setAddingToCart(true)
    setCartFeedback(null)
    try {
      await addCartItem({ productId: product.id, quantity: qty })
      setCartFeedback({
        type: 'success',
        message: `Added ${qty} × ${product.name} to your cart.`,
      })
    } catch (err) {
      setCartFeedback({
        type: 'error',
        message: err instanceof ApiError || err instanceof Error ? err.message : 'Unable to add item to cart.',
      })
    } finally {
      setAddingToCart(false)
    }
  }

  useEffect(() => {
    if (productId === null) {
      setProduct(null)
      setLoading(false)
      setError('Invalid product ID.')
      return
    }

    const validId = productId
    let cancelled = false

    async function loadProduct() {
      setLoading(true)
      setError(null)
      try {
        const data = await getProductById(validId)
        if (!cancelled) {
          setProduct(data)
        }
      } catch (err) {
        if (!cancelled) {
          setProduct(null)
          if (err instanceof ApiError) {
            setError(err.message)
          } else if (err instanceof Error) {
            setError(err.message)
          } else {
            setError('Unable to load product details.')
          }
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void loadProduct()
    return () => {
      cancelled = true
    }
  }, [productId, retryCount])

  return (
    <section className="catalog-section">
      <div className="container">
        <div className="breadcrumb-row">
          <Link to={backToProducts} className="back-link">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            Back to products
          </Link>
        </div>

        {/* Loading state */}
        {loading && (
          <div className="card detail-card" role="status" aria-live="polite">
            <div className="skeleton skeleton--badge" />
            <div className="skeleton skeleton--detail-title" />
            <div className="skeleton skeleton--price" />
            <div className="skeleton skeleton--line" />
            <div className="skeleton skeleton--line skeleton--short" />
          </div>
        )}

        {/* Error state */}
        {!loading && error && (
          <div className="card state-card state-card--wide" role="alert">
            <span className="badge badge--error">Unavailable</span>
            <h1 className="state-card__title">Could not load product</h1>
            <p className="state-card__desc">{error}</p>
            <div className="state-card__actions">
              <Link to="/products" className="btn btn-primary">
                Browse all products
              </Link>
              {productId !== null && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setRetryCount((count) => count + 1)}
                >
                  Try again
                </button>
              )}
            </div>
          </div>
        )}

        {/* Product detail view */}
        {!loading && !error && product && (
          <article className="card detail-card">
            <div className="detail-card__top">
              <Link
                to={`/products?category=${product.categoryId}`}
                className="badge badge--accent"
              >
                {product.categoryName}
              </Link>
              <span className={getStockStatus(product.stock).className}>
                {getStockStatus(product.stock).label}
              </span>
            </div>

            <h1 className="detail-card__title">{product.name}</h1>

            <div className="detail-card__price">{formatINR(product.price)}</div>

            <div className="detail-card__section">
              <h2 className="detail-card__label">Description</h2>
              <p className="detail-card__desc">
                {product.description?.trim()
                  ? product.description
                  : 'No description has been provided for this product.'}
              </p>
            </div>

            <dl className="detail-specs">
              <div className="detail-specs__item">
                <dt>Product ID</dt>
                <dd>#{product.id}</dd>
              </div>
              <div className="detail-specs__item">
                <dt>Category</dt>
                <dd>
                  <Link
                    to={`/products?category=${product.categoryId}`}
                    className="text-link"
                  >
                    {product.categoryName}
                  </Link>
                </dd>
              </div>
              <div className="detail-specs__item">
                <dt>Price (INR)</dt>
                <dd>{formatINR(product.price)}</dd>
              </div>
              <div className="detail-specs__item">
                <dt>Stock available</dt>
                <dd>{product.stock}</dd>
              </div>
            </dl>

            {product.stock > 0 ? (
              <div className="detail-cart-actions">
                <div className="qty-control" aria-label="Quantity selector">
                  <button
                    type="button"
                    className="qty-control__btn"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={addingToCart || quantity <= 1}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    className="qty-control__input"
                    min={1}
                    max={product.stock}
                    value={quantity}
                    onChange={(e) => {
                      const val = Number(e.target.value)
                      if (Number.isInteger(val) && val >= 1) {
                        setQuantity(Math.min(val, product.stock))
                      }
                    }}
                    aria-label="Quantity"
                  />
                  <button
                    type="button"
                    className="qty-control__btn"
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    disabled={addingToCart || quantity >= product.stock}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => void handleAddToCart()}
                  disabled={addingToCart}
                >
                  {addingToCart ? 'Adding…' : 'Add to cart'}
                </button>
              </div>
            ) : (
              <div className="alert alert--error" role="note">
                This product is currently out of stock.
              </div>
            )}

            {cartFeedback && (
              <div
                className={`alert ${cartFeedback.type === 'success' ? 'alert--success' : 'alert--error'} inline-alert`}
                role={cartFeedback.type === 'error' ? 'alert' : 'status'}
              >
                <span>{cartFeedback.message}</span>
                {cartFeedback.type === 'success' && (
                  <Link to="/cart" className="btn btn-secondary btn-sm">
                    View cart
                  </Link>
                )}
              </div>
            )}
          </article>
        )}
      </div>
    </section>
  )
}

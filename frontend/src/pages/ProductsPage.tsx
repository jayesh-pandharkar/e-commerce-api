import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { getCategories } from '../api/categoryApi'
import { ApiError } from '../api/client'
import { getProducts, getProductsByCategory } from '../api/productApi'
import type { CategoryResponse, ProductResponse } from '../types/api'
import { formatINR } from '../utils/currency'

function parseCategoryParam(value: string | null): number | null {
  if (!value || !/^\d+$/.test(value)) return null
  const parsed = Number(value)
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null
}

function getStockBadge(stock: number): { label: string; className: string } {
  if (stock <= 0) {
    return { label: 'Out of stock', className: 'badge badge--error' }
  }
  if (stock <= 5) {
    return { label: `Only ${stock} left`, className: 'badge badge--warning' }
  }
  return { label: `In stock (${stock})`, className: 'badge badge--success' }
}

function getErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof ApiError) return err.message
  if (err instanceof Error) return err.message
  return fallback
}

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const rawCategoryParam = searchParams.get('category')
  const selectedCategoryId = parseCategoryParam(rawCategoryParam)

  const [categories, setCategories] = useState<CategoryResponse[]>([])
  const [categoriesLoading, setCategoriesLoading] = useState(true)
  const [categoriesError, setCategoriesError] = useState<string | null>(null)
  const [categoryRetryCount, setCategoryRetryCount] = useState(0)

  const [products, setProducts] = useState<ProductResponse[]>([])
  const [productsLoading, setProductsLoading] = useState(true)
  const [productsError, setProductsError] = useState<string | null>(null)
  const [productsRetryCount, setProductsRetryCount] = useState(0)

  // Load categories once (or when retried)
  useEffect(() => {
    let cancelled = false

    async function loadCategories() {
      setCategoriesLoading(true)
      setCategoriesError(null)
      try {
        const data = await getCategories()
        if (!cancelled) {
          setCategories(data)
        }
      } catch (err) {
        if (!cancelled) {
          setCategoriesError(getErrorMessage(err, 'Unable to load categories.'))
        }
      } finally {
        if (!cancelled) {
          setCategoriesLoading(false)
        }
      }
    }

    void loadCategories()
    return () => {
      cancelled = true
    }
  }, [categoryRetryCount])

  // Load all products or filter via GET /api/products/category/{categoryId}
  useEffect(() => {
    let cancelled = false

    async function loadProducts() {
      setProductsLoading(true)
      setProductsError(null)
      try {
        const data =
          selectedCategoryId === null
            ? await getProducts()
            : await getProductsByCategory(selectedCategoryId)

        if (!cancelled) {
          setProducts(data)
        }
      } catch (err) {
        if (!cancelled) {
          setProducts([])
          setProductsError(getErrorMessage(err, 'Unable to load products.'))
        }
      } finally {
        if (!cancelled) {
          setProductsLoading(false)
        }
      }
    }

    void loadProducts()
    return () => {
      cancelled = true
    }
  }, [selectedCategoryId, productsRetryCount])

  function handleSelectCategory(categoryId: number | null) {
    if (categoryId === null) {
      setSearchParams({})
      return
    }
    setSearchParams({ category: String(categoryId) })
  }

  const selectedCategoryName =
    selectedCategoryId === null
      ? null
      : categories.find((category) => category.id === selectedCategoryId)?.name ??
        `Category #${selectedCategoryId}`

  const detailLinkState =
    selectedCategoryId === null
      ? undefined
      : { fromSearch: `?category=${selectedCategoryId}` }

  return (
    <section className="catalog-section">
      <div className="container">
        <header className="catalog-header">
          <div>
            <span className="badge badge--accent">Storefront</span>
            <h1 className="catalog-header__title">Products</h1>
            <p className="catalog-header__subtitle">
              Browse available products from the CommerceX catalog.
            </p>
          </div>
          {!productsLoading && !productsError && (
            <div className="catalog-count" role="status" aria-live="polite">
              {products.length} {products.length === 1 ? 'product' : 'products'}
              {selectedCategoryName ? ` in ${selectedCategoryName}` : ''}
            </div>
          )}
        </header>

        {/* Category filter bar */}
        <div className="category-bar" aria-label="Filter by category">
          <div className="category-chips" role="group" aria-label="Product categories">
            <button
              type="button"
              className={
                selectedCategoryId === null
                  ? 'category-chip category-chip--active'
                  : 'category-chip'
              }
              aria-pressed={selectedCategoryId === null}
              onClick={() => handleSelectCategory(null)}
            >
              All categories
            </button>

            {categoriesLoading && (
              <span className="category-status" role="status">
                Loading categories...
              </span>
            )}

            {!categoriesLoading &&
              categories.map((category) => {
                const isActive = selectedCategoryId === category.id
                return (
                  <button
                    key={category.id}
                    type="button"
                    className={
                      isActive ? 'category-chip category-chip--active' : 'category-chip'
                    }
                    aria-pressed={isActive}
                    onClick={() => handleSelectCategory(category.id)}
                  >
                    {category.name}
                  </button>
                )
              })}
          </div>

          {categoriesError && (
            <div className="alert alert--error inline-alert" role="alert">
              <span>{categoriesError}</span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setCategoryRetryCount((count) => count + 1)}
              >
                Retry categories
              </button>
            </div>
          )}
        </div>

        {/* Loading state */}
        {productsLoading && (
          <div className="product-grid" role="status" aria-live="polite" aria-label="Loading products">
            {[1, 2, 3].map((item) => (
              <div key={item} className="card product-skeleton">
                <div className="skeleton skeleton--badge" />
                <div className="skeleton skeleton--title" />
                <div className="skeleton skeleton--line" />
                <div className="skeleton skeleton--line skeleton--short" />
                <div className="product-skeleton__footer">
                  <div className="skeleton skeleton--price" />
                  <div className="skeleton skeleton--button" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error state */}
        {!productsLoading && productsError && (
          <div className="card state-card state-card--wide" role="alert">
            <span className="badge badge--error">Error</span>
            <h2 className="state-card__title">Could not load products</h2>
            <p className="state-card__desc">{productsError}</p>
            <div className="state-card__actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setProductsRetryCount((count) => count + 1)}
              >
                Try again
              </button>
              {selectedCategoryId !== null && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => handleSelectCategory(null)}
                >
                  Show all products
                </button>
              )}
            </div>
          </div>
        )}

        {/* Empty state */}
        {!productsLoading && !productsError && products.length === 0 && (
          <div className="card state-card state-card--wide" role="status">
            <span className="badge badge--neutral">Empty</span>
            <h2 className="state-card__title">
              {selectedCategoryId === null
                ? 'No products available yet'
                : 'No products in this category'}
            </h2>
            <p className="state-card__desc">
              {selectedCategoryId === null
                ? 'There are currently no products listed in the store catalog. Check back once an administrator adds products.'
                : `We could not find any products under ${selectedCategoryName}. Try selecting another category or viewing all products.`}
            </p>
            {selectedCategoryId !== null && (
              <div className="state-card__actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => handleSelectCategory(null)}
                >
                  Show all products
                </button>
              </div>
            )}
          </div>
        )}

        {/* Product grid */}
        {!productsLoading && !productsError && products.length > 0 && (
          <div className="product-grid">
            {products.map((product) => {
              const stockInfo = getStockBadge(product.stock)
              return (
                <article key={product.id} className="card product-card">
                  <div className="product-card__meta">
                    <button
                      type="button"
                      className="badge badge--accent badge--button"
                      onClick={() => handleSelectCategory(product.categoryId)}
                    >
                      {product.categoryName}
                    </button>
                    <span className={stockInfo.className}>{stockInfo.label}</span>
                  </div>

                  <h2 className="product-card__title">
                    <Link
                      to={`/products/${product.id}`}
                      state={detailLinkState}
                      className="product-card__title-link"
                    >
                      {product.name}
                    </Link>
                  </h2>

                  <p className="product-card__desc">
                    {product.description?.trim()
                      ? product.description
                      : 'No description provided.'}
                  </p>

                  <div className="product-card__footer">
                    <span className="product-card__price">{formatINR(product.price)}</span>
                    <Link
                      to={`/products/${product.id}`}
                      state={detailLinkState}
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

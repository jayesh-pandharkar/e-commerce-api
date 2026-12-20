import { useEffect, useState, type FormEvent } from 'react'
import { createCategory, getCategories } from '../api/categoryApi'
import { ApiError } from '../api/client'
import {
  createProduct,
  deleteProduct,
  getProducts,
  updateProduct,
} from '../api/productApi'
import type { CategoryResponse, ProductResponse } from '../types/api'
import { formatINR } from '../utils/currency'

interface ProductFormState {
  name: string
  description: string
  price: string
  stock: string
  categoryId: string
}

const emptyProductForm: ProductFormState = {
  name: '',
  description: '',
  price: '',
  stock: '',
  categoryId: '',
}

export function AdminPage() {
  const [categories, setCategories] = useState<CategoryResponse[]>([])
  const [products, setProducts] = useState<ProductResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [retryCount, setRetryCount] = useState(0)

  const [categoryName, setCategoryName] = useState('')
  const [categoryBusy, setCategoryBusy] = useState(false)

  const [editingId, setEditingId] = useState<number | null>(null)
  const [productForm, setProductForm] = useState<ProductFormState>(emptyProductForm)
  const [productBusy, setProductBusy] = useState(false)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  useEffect(() => {
    let cancelled = false

    async function loadData() {
      setLoading(true)
      setLoadError(null)
      try {
        const [cats, prods] = await Promise.all([getCategories(), getProducts()])
        if (!cancelled) {
          setCategories(cats)
          setProducts(prods)
          setProductForm((prev) =>
            prev.categoryId || cats.length === 0
              ? prev
              : { ...prev, categoryId: String(cats[0].id) },
          )
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(
            err instanceof ApiError || err instanceof Error
              ? err.message
              : 'Unable to load catalog data.',
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void loadData()
    return () => {
      cancelled = true
    }
  }, [retryCount])

  async function handleCreateCategory(e: FormEvent) {
    e.preventDefault()
    const trimmed = categoryName.trim()
    if (!trimmed) {
      setFeedback({ type: 'error', message: 'Category name is required.' })
      return
    }
    setCategoryBusy(true)
    setFeedback(null)
    try {
      const created = await createCategory({ name: trimmed })
      setCategories((prev) => [...prev, created])
      setCategoryName('')
      setProductForm((prev) =>
        prev.categoryId ? prev : { ...prev, categoryId: String(created.id) },
      )
      setFeedback({ type: 'success', message: `Category "${created.name}" created.` })
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof ApiError || err instanceof Error ? err.message : 'Failed to create category.',
      })
    } finally {
      setCategoryBusy(false)
    }
  }

  function startEditProduct(product: ProductResponse) {
    setEditingId(product.id)
    setProductForm({
      name: product.name,
      description: product.description ?? '',
      price: String(product.price),
      stock: String(product.stock),
      categoryId: String(product.categoryId),
    })
    setFeedback(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function cancelEdit() {
    setEditingId(null)
    setProductForm({
      ...emptyProductForm,
      categoryId: categories[0] ? String(categories[0].id) : '',
    })
  }

  async function handleProductSubmit(e: FormEvent) {
    e.preventDefault()
    const name = productForm.name.trim()
    const description = productForm.description.trim()
    const price = Number(productForm.price)
    const stock = Number(productForm.stock)
    const categoryId = Number(productForm.categoryId)

    if (!name) {
      setFeedback({ type: 'error', message: 'Product name is required.' })
      return
    }
    if (!Number.isFinite(price) || price <= 0) {
      setFeedback({ type: 'error', message: 'Price must be greater than 0.' })
      return
    }
    if (!Number.isInteger(stock) || stock < 0) {
      setFeedback({ type: 'error', message: 'Stock must be a non-negative integer.' })
      return
    }
    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      setFeedback({ type: 'error', message: 'Please select a valid category.' })
      return
    }

    const payload = {
      name,
      description: description || undefined,
      price,
      stock,
      categoryId,
    }

    setProductBusy(true)
    setFeedback(null)
    try {
      if (editingId !== null) {
        const updated = await updateProduct(editingId, payload)
        setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
        setFeedback({ type: 'success', message: `Product "${updated.name}" updated.` })
        cancelEdit()
      } else {
        const created = await createProduct(payload)
        setProducts((prev) => [...prev, created])
        setFeedback({ type: 'success', message: `Product "${created.name}" created.` })
        setProductForm({
          ...emptyProductForm,
          categoryId: String(categoryId),
        })
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof ApiError || err instanceof Error
            ? err.message
            : 'Failed to save product.',
      })
    } finally {
      setProductBusy(false)
    }
  }

  async function handleDeleteProduct(product: ProductResponse) {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) {
      return
    }
    setDeletingId(product.id)
    setFeedback(null)
    try {
      await deleteProduct(product.id)
      setProducts((prev) => prev.filter((p) => p.id !== product.id))
      if (editingId === product.id) {
        cancelEdit()
      }
      setFeedback({ type: 'success', message: `Product "${product.name}" deleted.` })
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof ApiError || err instanceof Error
            ? err.message
            : 'Failed to delete product.',
      })
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <section className="catalog-section">
      <div className="container">
        <div className="catalog-header">
          <div>
            <span className="badge badge--accent">Admin</span>
            <h1 className="catalog-header__title">Admin Dashboard</h1>
            <p className="catalog-header__subtitle">
              Create categories and manage products in the CommerceX catalog.
            </p>
          </div>
          {!loading && !loadError && (
            <span className="catalog-count">
              {categories.length} {categories.length === 1 ? 'category' : 'categories'} ·{' '}
              {products.length} {products.length === 1 ? 'product' : 'products'}
            </span>
          )}
        </div>

        {feedback && (
          <div
            className={`alert ${feedback.type === 'success' ? 'alert--success' : 'alert--error'} inline-alert`}
            role={feedback.type === 'error' ? 'alert' : 'status'}
            style={{ marginBottom: '1.5rem' }}
          >
            <span>{feedback.message}</span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setFeedback(null)}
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

        {!loading && loadError && (
          <div className="card state-card state-card--wide" role="alert">
            <span className="badge badge--error">Error</span>
            <h2 className="state-card__title">Could not load admin data</h2>
            <p className="state-card__desc">{loadError}</p>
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

        {!loading && !loadError && (
          <div className="admin-grid">
            {/* Categories panel */}
            <div className="card admin-panel">
              <h2 className="admin-panel__title">Categories</h2>
              <form className="admin-inline-form" onSubmit={(e) => void handleCreateCategory(e)}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="New category name"
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  disabled={categoryBusy}
                  aria-label="New category name"
                />
                <button type="submit" className="btn btn-primary" disabled={categoryBusy}>
                  {categoryBusy ? 'Adding…' : 'Add category'}
                </button>
              </form>
              {categories.length === 0 ? (
                <p className="admin-empty">No categories yet. Create one before adding products.</p>
              ) : (
                <div className="category-chips" style={{ marginTop: '1rem' }}>
                  {categories.map((cat) => (
                    <span key={cat.id} className="badge badge--accent">
                      #{cat.id} {cat.name}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Product form panel */}
            <div className="card admin-panel">
              <div className="admin-panel__header">
                <h2 className="admin-panel__title">
                  {editingId !== null ? `Edit Product #${editingId}` : 'Add Product'}
                </h2>
                {editingId !== null && (
                  <button type="button" className="btn btn-secondary btn-sm" onClick={cancelEdit}>
                    Cancel edit
                  </button>
                )}
              </div>

              <form className="auth-form" onSubmit={(e) => void handleProductSubmit(e)}>
                <div className="form-group">
                  <label className="form-label" htmlFor="prod-name">
                    Name
                  </label>
                  <input
                    id="prod-name"
                    type="text"
                    className="form-input"
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    disabled={productBusy}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="prod-desc">
                    Description (optional)
                  </label>
                  <textarea
                    id="prod-desc"
                    className="form-input"
                    rows={3}
                    value={productForm.description}
                    onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                    disabled={productBusy}
                  />
                </div>

                <div className="admin-form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="prod-price">
                      Price (INR)
                    </label>
                    <input
                      id="prod-price"
                      type="number"
                      step="0.01"
                      min="0.01"
                      className="form-input"
                      value={productForm.price}
                      onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                      disabled={productBusy}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="prod-stock">
                      Stock
                    </label>
                    <input
                      id="prod-stock"
                      type="number"
                      step="1"
                      min="0"
                      className="form-input"
                      value={productForm.stock}
                      onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                      disabled={productBusy}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="prod-category">
                    Category
                  </label>
                  <select
                    id="prod-category"
                    className="form-input"
                    value={productForm.categoryId}
                    onChange={(e) => setProductForm({ ...productForm, categoryId: e.target.value })}
                    disabled={productBusy || categories.length === 0}
                    required
                  >
                    {categories.length === 0 && <option value="">Create a category first</option>}
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={productBusy || categories.length === 0}
                >
                  {productBusy
                    ? 'Saving…'
                    : editingId !== null
                      ? 'Update product'
                      : 'Create product'}
                </button>
              </form>
            </div>

            {/* Product table */}
            <div className="card admin-panel admin-panel--full">
              <h2 className="admin-panel__title">Products</h2>
              {products.length === 0 ? (
                <p className="admin-empty">No products yet.</p>
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Stock</th>
                        <th className="text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((product) => (
                        <tr key={product.id}>
                          <td>#{product.id}</td>
                          <td>
                            <strong>{product.name}</strong>
                          </td>
                          <td>{product.categoryName}</td>
                          <td>{formatINR(product.price)}</td>
                          <td>{product.stock}</td>
                          <td className="text-right">
                            <div className="table-actions">
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => startEditProduct(product)}
                                disabled={deletingId === product.id}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm btn-danger-outline"
                                onClick={() => void handleDeleteProduct(product)}
                                disabled={deletingId === product.id}
                              >
                                {deletingId === product.id ? 'Deleting…' : 'Delete'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

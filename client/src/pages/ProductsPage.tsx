import AddIcon from '@mui/icons-material/Add'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import { useCallback, useState } from 'react'
import { toast } from 'react-toastify'
import {
  createProduct,
  deleteProduct,
  fetchProducts,
  updateProduct,
} from '@/api/products'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { EmptyState } from '@/components/common/EmptyState'
import { LoadingBox } from '@/components/common/LoadingBox'
import { PageHeader } from '@/components/common/PageHeader'
import { PageMotion } from '@/components/common/PageMotion'
import { ProductFormDialog } from '@/components/products/ProductFormDialog'
import { ProductsTable } from '@/components/products/ProductsTable'
import { useAuth } from '@/hooks/useAuth'
import { useAsync } from '@/hooks/useAsync'
import type { Product, ProductPayload } from '@/types/product'
import { getErrorMessage } from '@/utils/errors'
import { canManageProducts } from '@/utils/permissions'

export function ProductsPage() {
  const { user } = useAuth()
  const canManage = user ? canManageProducts(user.role) : false

  const { data: products, loading, error, execute, setData } = useAsync(fetchProducts)

  const [formOpen, setFormOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [formLoading, setFormLoading] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const handleCreate = () => {
    setSelectedProduct(null)
    setFormOpen(true)
  }

  const handleEdit = (product: Product) => {
    setSelectedProduct(product)
    setFormOpen(true)
  }

  const handleFormSubmit = async (payload: ProductPayload) => {
    setFormLoading(true)

    try {
      if (selectedProduct?.id) {
        const updated = await updateProduct(selectedProduct.id, payload)
        setData((prev) =>
          (prev ?? []).map((item) => (item.id === updated.id ? updated : item)),
        )
        toast.success('Product updated successfully')
      } else {
        const created = await createProduct(payload)
        setData((prev) => [...(prev ?? []), created])
        toast.success('Product created successfully')
      }

      setFormOpen(false)
      setSelectedProduct(null)
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to save product'))
      throw err
    } finally {
      setFormLoading(false)
    }
  }

  const handleDeleteConfirm = async () => {
    if (!deleteTarget?.id) return

    setDeleteLoading(true)

    try {
      await deleteProduct(deleteTarget.id)
      setData((prev) => (prev ?? []).filter((item) => item.id !== deleteTarget.id))
      toast.success('Product deleted successfully')
      setDeleteTarget(null)
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete product'))
    } finally {
      setDeleteLoading(false)
    }
  }

  const reload = useCallback(() => {
    void execute().catch(() => toast.error('Failed to refresh products'))
  }, [execute])

  return (
    <PageMotion>
      <PageHeader
        title="Products"
        description={
          canManage
            ? 'Manage your product catalog and pricing inputs.'
            : 'View product catalog (read-only).'
        }
        action={
          canManage ? (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleCreate}
              className="w-full normal-case sm:w-auto"
            >
              Add product
            </Button>
          ) : undefined
        }
      />

      {error && (
        <Alert severity="error" className="mb-4">
          {error}{' '}
          <Button size="small" onClick={reload}>
            Retry
          </Button>
        </Alert>
      )}

      {loading && <LoadingBox message="Loading products..." />}

      {!loading && !error && products?.length === 0 && (
        <EmptyState
          title="No products yet"
          description={
            canManage
              ? 'Create your first product to get started.'
              : 'No products are available in the catalog.'
          }
          action={
            canManage ? (
              <Button variant="contained" startIcon={<AddIcon />} onClick={handleCreate}>
                Add product
              </Button>
            ) : undefined
          }
        />
      )}

      {!loading && products && products.length > 0 && (
        <ProductsTable
          products={products}
          canManage={canManage}
          onEdit={handleEdit}
          onDelete={setDeleteTarget}
        />
      )}

      <ProductFormDialog
        open={formOpen}
        product={selectedProduct}
        loading={formLoading}
        onClose={() => {
          setFormOpen(false)
          setSelectedProduct(null)
        }}
        onSubmit={handleFormSubmit}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete product"
        description={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
        loading={deleteLoading}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
      />
    </PageMotion>
  )
}

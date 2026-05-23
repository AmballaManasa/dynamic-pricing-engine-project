import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Grid from '@mui/material/Grid'
import { useState, type FormEvent } from 'react'
import { AuthTextField } from '@/components/auth/AuthTextField'
import type { Product, ProductPayload } from '@/types/product'

const emptyForm: ProductPayload = {
  name: '',
  basePrice: 0,
  stock: 0,
  category: '',
  demandScore: 0,
}

function getInitialForm(product?: Product | null): ProductPayload {
  if (!product) return emptyForm

  return {
    name: product.name,
    basePrice: product.basePrice,
    stock: product.stock,
    category: product.category,
    demandScore: product.demandScore,
  }
}

type ProductFormFieldsProps = {
  product?: Product | null
  loading: boolean
  onClose: () => void
  onSubmit: (payload: ProductPayload) => Promise<void>
}

function ProductFormFields({
  product,
  loading,
  onClose,
  onSubmit,
}: ProductFormFieldsProps) {
  const [form, setForm] = useState<ProductPayload>(() => getInitialForm(product))
  const isEdit = Boolean(product?.id)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    await onSubmit({
      name: form.name.trim(),
      category: form.category.trim(),
      basePrice: Number(form.basePrice),
      stock: Number(form.stock),
      demandScore: Number(form.demandScore),
    })
  }

  return (
    <form onSubmit={handleSubmit}>
      <DialogTitle>{isEdit ? 'Edit product' : 'Add product'}</DialogTitle>
      <DialogContent className="pt-2">
        <Grid container spacing={2}>
          <Grid size={{ xs: 12 }}>
            <AuthTextField
              label="Name"
              required
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              margin="dense"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <AuthTextField
              label="Category"
              required
              value={form.category}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, category: e.target.value }))
              }
              margin="dense"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <AuthTextField
              label="Base price"
              type="number"
              required
              slotProps={{ htmlInput: { min: 0, step: 0.01 } }}
              value={form.basePrice}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, basePrice: Number(e.target.value) }))
              }
              margin="dense"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <AuthTextField
              label="Stock"
              type="number"
              required
              slotProps={{ htmlInput: { min: 0, step: 1 } }}
              value={form.stock}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, stock: Number(e.target.value) }))
              }
              margin="dense"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <AuthTextField
              label="Demand score"
              type="number"
              required
              slotProps={{ htmlInput: { min: 0, max: 100, step: 1 } }}
              value={form.demandScore}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  demandScore: Number(e.target.value),
                }))
              }
              margin="dense"
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions className="px-4 pb-4">
        <Button onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button type="submit" variant="contained" disabled={loading}>
          {loading ? 'Saving...' : isEdit ? 'Update' : 'Create'}
        </Button>
      </DialogActions>
    </form>
  )
}

type ProductFormDialogProps = {
  open: boolean
  product?: Product | null
  loading?: boolean
  onClose: () => void
  onSubmit: (payload: ProductPayload) => Promise<void>
}

export function ProductFormDialog({
  open,
  product,
  loading = false,
  onClose,
  onSubmit,
}: ProductFormDialogProps) {
  const formKey = product?.id != null ? String(product.id) : 'create'

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      {open && (
        <ProductFormFields
          key={formKey}
          product={product}
          loading={loading}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      )}
    </Dialog>
  )
}

import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'
import IconButton from '@mui/material/IconButton'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Tooltip from '@mui/material/Tooltip'
import { ResponsiveTable } from '@/components/common/ResponsiveTable'
import type { Product } from '@/types/product'
import { formatCurrency } from '@/utils/format'

type ProductsTableProps = {
  products: Product[]
  canManage: boolean
  onEdit: (product: Product) => void
  onDelete: (product: Product) => void
}

export function ProductsTable({
  products,
  canManage,
  onEdit,
  onDelete,
}: ProductsTableProps) {
  return (
    <ResponsiveTable>
      <TableHead>
        <TableRow>
          <TableCell>ID</TableCell>
          <TableCell>Name</TableCell>
          <TableCell>Category</TableCell>
          <TableCell align="right">Base price</TableCell>
          <TableCell align="right">Stock</TableCell>
          <TableCell align="right">Demand</TableCell>
          {canManage && <TableCell align="right">Actions</TableCell>}
        </TableRow>
      </TableHead>
      <TableBody>
        {products.map((product) => (
          <TableRow key={product.id} hover>
            <TableCell>{product.id}</TableCell>
            <TableCell className="font-medium">{product.name}</TableCell>
            <TableCell>{product.category}</TableCell>
            <TableCell align="right">{formatCurrency(product.basePrice)}</TableCell>
            <TableCell align="right">{product.stock}</TableCell>
            <TableCell align="right">{product.demandScore}</TableCell>
            {canManage && (
              <TableCell align="right">
                <Tooltip title="Edit">
                  <IconButton size="small" onClick={() => onEdit(product)}>
                    <EditIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Delete">
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => onDelete(product)}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </TableCell>
            )}
          </TableRow>
        ))}
      </TableBody>
    </ResponsiveTable>
  )
}

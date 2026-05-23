import Chip from '@mui/material/Chip'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import { ResponsiveTable } from '@/components/common/ResponsiveTable'
import type { AuditLog } from '@/types/auditLog'
import { formatCurrency, formatDateTime } from '@/utils/format'

type AuditLogsTableProps = {
  logs: AuditLog[]
}

function actionColor(action: string): 'default' | 'success' | 'warning' | 'error' {
  const normalized = action.toUpperCase()

  if (normalized.includes('CREATE')) return 'success'
  if (normalized.includes('UPDATE')) return 'warning'
  if (normalized.includes('DELETE')) return 'error'
  return 'default'
}

export function AuditLogsTable({ logs }: AuditLogsTableProps) {
  return (
    <ResponsiveTable>
      <TableHead>
        <TableRow>
          <TableCell>ID</TableCell>
          <TableCell>Action</TableCell>
          <TableCell>Product ID</TableCell>
          <TableCell align="right">Old price</TableCell>
          <TableCell align="right">New price</TableCell>
          <TableCell>Timestamp</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {logs.map((log) => (
          <TableRow key={log.id} hover>
            <TableCell>{log.id}</TableCell>
            <TableCell>
              <Chip
                size="small"
                label={log.action}
                color={actionColor(log.action)}
                variant="outlined"
              />
            </TableCell>
            <TableCell>{log.productId ?? '—'}</TableCell>
            <TableCell align="right">{formatCurrency(log.oldPrice)}</TableCell>
            <TableCell align="right">{formatCurrency(log.newPrice)}</TableCell>
            <TableCell className="whitespace-nowrap">
              {formatDateTime(log.timestamp)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </ResponsiveTable>
  )
}

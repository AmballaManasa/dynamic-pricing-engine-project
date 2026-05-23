import Paper from '@mui/material/Paper'
import Table from '@mui/material/Table'
import TableContainer from '@mui/material/TableContainer'
import type { ReactNode } from 'react'

type ResponsiveTableProps = {
  children: ReactNode
}

export function ResponsiveTable({ children }: ResponsiveTableProps) {
  return (
    <TableContainer
      component={Paper}
      elevation={0}
      className="rounded-xl border border-gray-200 dark:border-gray-700"
    >
      <Table size="small" className="min-w-[640px]">
        {children}
      </Table>
    </TableContainer>
  )
}

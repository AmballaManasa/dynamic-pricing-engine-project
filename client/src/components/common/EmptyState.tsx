import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import type { ReactNode } from 'react'

type EmptyStateProps = {
  title: string
  description?: string
  action?: ReactNode
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <Box className="flex flex-col items-center justify-center gap-2 py-12 text-center">
      <Typography variant="subtitle1" className="font-medium">
        {title}
      </Typography>
      {description && (
        <Typography variant="body2" color="text.secondary" className="max-w-md">
          {description}
        </Typography>
      )}
      {action && <Box className="mt-2">{action}</Box>}
    </Box>
  )
}

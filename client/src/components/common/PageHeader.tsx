import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import type { ReactNode } from 'react'

type PageHeaderProps = {
  title: string
  description?: string
  action?: ReactNode
}

export function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <Box className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <Box>
        <Typography variant="h4" component="h1" className="font-semibold">
          {title}
        </Typography>
        {description && (
          <Typography variant="body2" color="text.secondary" className="mt-1">
            {description}
          </Typography>
        )}
      </Box>
      {action && <Box className="shrink-0">{action}</Box>}
    </Box>
  )
}

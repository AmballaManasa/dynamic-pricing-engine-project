import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import Typography from '@mui/material/Typography'

type LoadingBoxProps = {
  message?: string
  minHeight?: number
}

export function LoadingBox({ message = 'Loading...', minHeight = 240 }: LoadingBoxProps) {
  return (
    <Box
      className="flex flex-col items-center justify-center gap-3"
      sx={{ minHeight }}
    >
      <CircularProgress size={36} />
      <Typography variant="body2" color="text.secondary">
        {message}
      </Typography>
    </Box>
  )
}

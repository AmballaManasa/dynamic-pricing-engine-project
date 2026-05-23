import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Divider from '@mui/material/Divider'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { motion } from 'framer-motion'
import type { PricingResult } from '@/types/pricing'
import { formatCurrency } from '@/utils/format'

type PricingResultCardProps = {
  result: PricingResult
}

export function PricingResultCard({ result }: PricingResultCardProps) {
  const priceDelta = result.dynamicPrice - result.basePrice
  const percentChange =
    result.basePrice > 0 ? (priceDelta / result.basePrice) * 100 : 0
  const isIncrease = priceDelta >= 0

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <Paper
        elevation={0}
        className="rounded-xl border border-gray-200 p-6 dark:border-gray-700"
      >
        <Box className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <Box>
            <Typography variant="overline" color="text.secondary">
              Product
            </Typography>
            <Typography variant="h5" className="font-semibold">
              {result.productName}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              ID: {result.productId}
            </Typography>
          </Box>
          <Chip
            label={`${isIncrease ? '+' : ''}${percentChange.toFixed(1)}%`}
            color={isIncrease ? 'success' : 'error'}
            variant="outlined"
          />
        </Box>

        <Divider className="mb-4" />

        <Box className="grid gap-4 sm:grid-cols-3">
          <Box>
            <Typography variant="caption" color="text.secondary">
              Base price
            </Typography>
            <Typography variant="h6">{formatCurrency(result.basePrice)}</Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">
              Dynamic price
            </Typography>
            <Typography variant="h6" className="text-blue-600 dark:text-blue-400">
              {formatCurrency(result.dynamicPrice)}
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">
              Adjustment
            </Typography>
            <Typography
              variant="h6"
              className={isIncrease ? 'text-green-600' : 'text-red-600'}
            >
              {isIncrease ? '+' : ''}
              {formatCurrency(priceDelta)}
            </Typography>
          </Box>
        </Box>
      </Paper>
    </motion.div>
  )
}

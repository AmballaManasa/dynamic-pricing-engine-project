import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

type PageMotionProps = {
  children: ReactNode
  className?: string
}

export function PageMotion({ children, className }: PageMotionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

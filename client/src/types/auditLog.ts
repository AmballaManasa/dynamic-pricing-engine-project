export type AuditLog = {
  id: number
  action: string
  productId: number | null
  oldPrice: number | null
  newPrice: number | null
  timestamp: string
}

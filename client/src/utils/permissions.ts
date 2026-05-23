import type { UserRole } from '@/types/auth'

const PRODUCT_MANAGER_ROLES: UserRole[] = ['ADMIN', 'PRICING_MANAGER']

export function canManageProducts(role: UserRole): boolean {
  return PRODUCT_MANAGER_ROLES.includes(role)
}

import { ROUTES } from '@/routes/paths'
import type { UserRole } from '@/types/auth'

export function getHomeRoute(role: UserRole): string {
  if (role === 'ADMIN') {
    return ROUTES.adminDashboard
  }
  if (role === 'PRICING_MANAGER') {
    return ROUTES.pricingSimulator
  }

  return ROUTES.userDashboard
}

export function hasRole(userRole: UserRole, allowedRoles: UserRole[]): boolean {
  return allowedRoles.includes(userRole)
}

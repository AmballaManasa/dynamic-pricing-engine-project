import { ROUTES } from '@/routes/paths'
import type { UserRole } from '@/types/auth'

export const ADMIN_ROLES: UserRole[] = ['ADMIN']
export const USER_DASHBOARD_ROLES: UserRole[] = ['ADMIN', 'USER', 'PRICING_MANAGER']
export const SHARED_ROLES: UserRole[] = ['ADMIN', 'USER', 'PRICING_MANAGER']

export const AUDIT_LOG_ROLES: UserRole[] = ['ADMIN', 'PRICING_MANAGER']

export const ROUTE_ROLES: Record<string, UserRole[]> = {
  [ROUTES.adminDashboard]: ADMIN_ROLES,
  [ROUTES.auditLogs]: AUDIT_LOG_ROLES,
  [ROUTES.userDashboard]: USER_DASHBOARD_ROLES,
  [ROUTES.products]: SHARED_ROLES,
  [ROUTES.pricingSimulator]: SHARED_ROLES,
}

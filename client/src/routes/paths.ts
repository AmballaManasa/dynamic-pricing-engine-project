export const ROUTES = {
  login: '/login',
  register: '/register',
  adminDashboard: '/admin/dashboard',
  userDashboard: '/user/dashboard',
  products: '/products',
  pricingSimulator: '/pricing-simulator',
  auditLogs: '/audit-logs',
} as const

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES]

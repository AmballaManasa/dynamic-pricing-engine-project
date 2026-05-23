import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthLayout } from '@/layouts/AuthLayout'
import { MainLayout } from '@/layouts/MainLayout'
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage'
import { AuditLogsPage } from '@/pages/AuditLogsPage'
import { LoginPage } from '@/pages/LoginPage'
import { PricingSimulatorPage } from '@/pages/PricingSimulatorPage'
import { ProductsPage } from '@/pages/ProductsPage'
import { RegisterPage } from '@/pages/RegisterPage'
import { UserDashboardPage } from '@/pages/user/UserDashboardPage'
import { GuestRoute } from '@/routes/GuestRoute'
import { ProtectedRoute } from '@/routes/ProtectedRoute'
import { ROUTES } from '@/routes/paths'
import {
  ADMIN_ROLES,
  AUDIT_LOG_ROLES,
  SHARED_ROLES,
  USER_DASHBOARD_ROLES,
} from '@/routes/roleAccess'
import { getHomeRoute } from '@/utils/auth'
import { useAuth } from '@/hooks/useAuth'

function RootRedirect() {
  const { isAuthenticated, isLoading, user } = useAuth()

  if (isLoading) {
    return (
      <Box className="flex min-h-screen items-center justify-center">
        <CircularProgress />
      </Box>
    )
  }

  if (isAuthenticated && user) {
    return <Navigate to={getHomeRoute(user.role)} replace />
  }

  return <Navigate to={ROUTES.login} replace />
}

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route element={<AuthLayout />}>
          <Route path={ROUTES.login} element={<LoginPage />} />
          <Route path={ROUTES.register} element={<RegisterPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route element={<ProtectedRoute roles={ADMIN_ROLES} />}>
            <Route path={ROUTES.adminDashboard} element={<AdminDashboardPage />} />
          </Route>

          <Route element={<ProtectedRoute roles={AUDIT_LOG_ROLES} />}>
            <Route path={ROUTES.auditLogs} element={<AuditLogsPage />} />
          </Route>

          <Route element={<ProtectedRoute roles={USER_DASHBOARD_ROLES} />}>
            <Route path={ROUTES.userDashboard} element={<UserDashboardPage />} />
          </Route>

          <Route element={<ProtectedRoute roles={SHARED_ROLES} />}>
            <Route path={ROUTES.products} element={<ProductsPage />} />
            <Route
              path={ROUTES.pricingSimulator}
              element={<PricingSimulatorPage />}
            />
          </Route>
        </Route>
      </Route>

      <Route path="/" element={<RootRedirect />} />
      <Route path="*" element={<RootRedirect />} />
    </Routes>
  )
}

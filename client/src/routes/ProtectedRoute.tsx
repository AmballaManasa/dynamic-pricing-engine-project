import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { ROUTES } from '@/routes/paths'
import type { UserRole } from '@/types/auth'
import { getHomeRoute, hasRole } from '@/utils/auth'

type ProtectedRouteProps = {
  roles?: UserRole[]
}

export function ProtectedRoute({ roles }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, user } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <Box className="flex min-h-screen items-center justify-center">
        <CircularProgress />
      </Box>
    )
  }

  if (!isAuthenticated || !user) {
    return <Navigate to={ROUTES.login} state={{ from: location }} replace />
  }

  if (roles && !hasRole(user.role, roles)) {
    return <Navigate to={getHomeRoute(user.role)} replace />
  }

  return <Outlet />
}

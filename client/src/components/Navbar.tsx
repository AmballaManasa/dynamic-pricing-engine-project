import DarkModeIcon from '@mui/icons-material/DarkMode'
import LightModeIcon from '@mui/icons-material/LightMode'
import LogoutIcon from '@mui/icons-material/Logout'
import MenuIcon from '@mui/icons-material/Menu'
import AppBar from '@mui/material/AppBar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { useTheme } from '@/hooks/useTheme'
import { ROUTES } from '@/routes/paths'
import { APP_NAME } from '@/utils/constants'

type NavbarProps = {
  onMenuClick: () => void
}

export function Navbar({ onMenuClick }: NavbarProps) {
  const { mode, toggleMode } = useTheme()
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate(ROUTES.login, { replace: true })
  }

  return (
    <AppBar
      position="sticky"
      color="default"
      elevation={0}
      className="border-b border-gray-200 dark:border-gray-700"
    >
      <Toolbar className="gap-2">
        <IconButton
          edge="start"
          color="inherit"
          aria-label="open navigation"
          onClick={onMenuClick}
          sx={{ display: { md: 'none' } }}
        >
          <MenuIcon />
        </IconButton>

        <Typography variant="h6" component="div" className="flex-1 font-semibold">
          {APP_NAME}
        </Typography>

        {user && (
          <Typography
            variant="body2"
            color="text.secondary"
            className="hidden sm:block"
          >
            {user.name} ({user.role})
          </Typography>
        )}

        <Box className="flex items-center gap-1">
          <IconButton
            color="inherit"
            aria-label={`Switch to ${mode === 'light' ? 'dark' : 'light'} mode`}
            onClick={toggleMode}
          >
            {mode === 'light' ? <DarkModeIcon /> : <LightModeIcon />}
          </IconButton>

          <Button
            color="inherit"
            startIcon={<LogoutIcon />}
            onClick={handleLogout}
            className="hidden normal-case sm:flex"
          >
            Logout
          </Button>

          <IconButton
            color="inherit"
            aria-label="logout"
            onClick={handleLogout}
            sx={{ display: { sm: 'none' } }}
          >
            <LogoutIcon />
          </IconButton>
        </Box>
      </Toolbar>
    </AppBar>
  )
}

import AssessmentIcon from '@mui/icons-material/Assessment'
import DashboardIcon from '@mui/icons-material/Dashboard'
import InventoryIcon from '@mui/icons-material/Inventory'
import LogoutIcon from '@mui/icons-material/Logout'
import ScienceIcon from '@mui/icons-material/Science'
import Box from '@mui/material/Box'
import Divider from '@mui/material/Divider'
import Drawer from '@mui/material/Drawer'
import List from '@mui/material/List'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Typography from '@mui/material/Typography'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { ROUTES } from '@/routes/paths'
import { APP_NAME, DRAWER_WIDTH } from '@/utils/constants'

// Custom icons imports
import PeopleIcon from '@mui/icons-material/People'
import SupervisorAccountIcon from '@mui/icons-material/SupervisorAccount'
import GavelIcon from '@mui/icons-material/Gavel'
import AnalyticsIcon from '@mui/icons-material/Analytics'
import SettingsIcon from '@mui/icons-material/Settings'
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive'
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart'
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong'
import AccountCircleIcon from '@mui/icons-material/AccountCircle'
import QueryStatsIcon from '@mui/icons-material/QueryStats'

type SidebarProps = {
  mobileOpen: boolean
  onMobileClose: () => void
}

type MenuItem = {
  label: string
  path: string
  tab?: string
  icon: React.ReactNode
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  
  const currentPath = location.pathname
  const currentSearch = location.search

  const handleLogout = () => {
    logout()
    onNavigate?.()
    navigate(ROUTES.login, { replace: true })
  }

  // Generate menu items dynamically based on user role
  const getMenuItems = (): MenuItem[] => {
    if (!user) return []

    switch (user.role) {
      case 'ADMIN':
        return [
          { label: 'Dashboard', path: ROUTES.adminDashboard, tab: 'dashboard', icon: <DashboardIcon /> },
          { label: 'Users', path: ROUTES.adminDashboard, tab: 'users', icon: <PeopleIcon /> },
          { label: 'Managers', path: ROUTES.adminDashboard, tab: 'managers', icon: <SupervisorAccountIcon /> },
          { label: 'Products', path: ROUTES.products, icon: <InventoryIcon /> },
          { label: 'Rules', path: ROUTES.adminDashboard, tab: 'rules', icon: <GavelIcon /> },
          { label: 'Analytics', path: ROUTES.adminDashboard, tab: 'analytics', icon: <AnalyticsIcon /> },
          { label: 'Audit Logs', path: ROUTES.auditLogs, icon: <AssessmentIcon /> },
          { label: 'Settings', path: ROUTES.adminDashboard, tab: 'settings', icon: <SettingsIcon /> },
        ]

      case 'PRICING_MANAGER':
        return [
          { label: 'Dashboard', path: ROUTES.pricingSimulator, tab: 'dashboard', icon: <DashboardIcon /> },
          { label: 'Products', path: ROUTES.pricingSimulator, tab: 'products', icon: <InventoryIcon /> },
          { label: 'Pricing Rules', path: ROUTES.pricingSimulator, tab: 'rules', icon: <GavelIcon /> },
          { label: 'Strategies', path: ROUTES.pricingSimulator, tab: 'strategies', icon: <QueryStatsIcon /> },
          { label: 'Simulator', path: ROUTES.pricingSimulator, tab: 'simulator', icon: <ScienceIcon /> },
          { label: 'Analytics', path: ROUTES.pricingSimulator, tab: 'analytics', icon: <AnalyticsIcon /> },
          { label: 'Alerts', path: ROUTES.pricingSimulator, tab: 'alerts', icon: <NotificationsActiveIcon /> },
        ]

      case 'USER':
        return [
          { label: 'Dashboard', path: ROUTES.userDashboard, tab: 'dashboard', icon: <DashboardIcon /> },
          { label: 'Products', path: ROUTES.userDashboard, tab: 'products', icon: <InventoryIcon /> },
          { label: 'Cart', path: ROUTES.userDashboard, tab: 'cart', icon: <ShoppingCartIcon /> },
          { label: 'Orders', path: ROUTES.userDashboard, tab: 'orders', icon: <ReceiptLongIcon /> },
          { label: 'Alerts', path: ROUTES.userDashboard, tab: 'alerts', icon: <NotificationsActiveIcon /> },
          { label: 'Profile', path: ROUTES.userDashboard, tab: 'profile', icon: <AccountCircleIcon /> },
        ]

      default:
        return []
    }
  }

  const items = getMenuItems()

  const isItemActive = (item: MenuItem) => {
    // If the path doesn't match, definitely inactive
    if (currentPath !== item.path) return false
    
    // If the item expects a specific tab
    if (item.tab) {
      if (item.tab === 'dashboard') {
        // Active if tab is explicitly 'dashboard' or if there is no tab query parameter at all
        return currentSearch.includes('tab=dashboard') || !currentSearch.includes('tab=')
      }
      return currentSearch.includes(`tab=${item.tab}`)
    }
    
    // If no tab is expected on this menu item (e.g. shared pages like /products)
    return !currentSearch.includes('tab=')
  }

  return (
    <Box className="flex h-full flex-col bg-slate-950 text-slate-200 border-r border-slate-900 shadow-2xl">
      <Box className="px-6 py-6 flex flex-col gap-1.5 bg-gradient-to-b from-slate-900 to-slate-950">
        <Typography variant="subtitle1" className="font-black tracking-wider text-indigo-400">
          {APP_NAME}
        </Typography>
        {user && (
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-gray-200 leading-tight">
              {user.name}
            </span>
            <span className="text-[10px] font-bold text-indigo-400/80 uppercase tracking-wider block mt-0.5">
              {user.role}
            </span>
          </div>
        )}
      </Box>

      <Divider className="border-slate-900" />

      <List component="nav" className="flex-1 px-3 py-4 overflow-y-auto space-y-1">
        {items.map((item, index) => {
          const active = isItemActive(item)
          const href = item.tab ? `${item.path}?tab=${item.tab}` : item.path

          return (
            <ListItemButton
              key={index}
              component={Link}
              to={href}
              onClick={onNavigate}
              selected={active}
              sx={{
                borderRadius: '12px',
                mb: 0.5,
                color: active ? '#818cf8' : '#94a3b8',
                backgroundColor: active ? 'rgba(99, 102, 241, 0.12) !important' : 'transparent',
                borderLeft: active ? '3px solid #6366f1' : '3px solid transparent',
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.03)',
                  color: '#e2e8f0',
                },
                '& .MuiListItemIcon-root': {
                  color: active ? '#818cf8' : '#64748b',
                  minWidth: '40px',
                },
                '& .MuiListItemText-primary': {
                  fontSize: '0.875rem',
                  fontWeight: active ? 700 : 500,
                }
              }}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItemButton>
          )
        })}
      </List>

      <Divider className="border-slate-900" />

      <Box className="p-3">
        <ListItemButton 
          onClick={handleLogout} 
          sx={{
            borderRadius: '12px',
            color: '#ef4444',
            '&:hover': {
              backgroundColor: 'rgba(239, 68, 68, 0.08)',
            },
            '& .MuiListItemIcon-root': {
              color: '#ef4444',
              minWidth: '40px',
            },
            '& .MuiListItemText-primary': {
              fontSize: '0.875rem',
              fontWeight: 600,
            }
          }}
        >
          <ListItemIcon>
            <LogoutIcon />
          </ListItemIcon>
          <ListItemText primary="Logout" />
        </ListItemButton>
      </Box>
    </Box>
  )
}

export function Sidebar({ mobileOpen, onMobileClose }: SidebarProps) {
  return (
    <Box
      component="nav"
      sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}
      aria-label="sidebar navigation"
    >
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onMobileClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { 
            boxSizing: 'border-box', 
            width: DRAWER_WIDTH,
            borderRight: 'none',
          },
        }}
      >
        <SidebarContent onNavigate={onMobileClose} />
      </Drawer>

      <Drawer
        variant="permanent"
        open
        sx={{
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': { 
            boxSizing: 'border-box', 
            width: DRAWER_WIDTH,
            borderRight: 'none',
          },
        }}
      >
        <SidebarContent />
      </Drawer>
    </Box>
  )
}


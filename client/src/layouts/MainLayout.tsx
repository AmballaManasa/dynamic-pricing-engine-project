import Box from '@mui/material/Box'
import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Navbar } from '@/components/Navbar'
import { Sidebar } from '@/components/Sidebar'
import { DRAWER_WIDTH } from '@/utils/constants'

export function MainLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <Box className="flex min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Sidebar
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      <Box
        component="main"
        className="flex min-h-screen flex-1 flex-col overflow-x-hidden"
        sx={{ width: { md: `calc(100% - ${DRAWER_WIDTH}px)` } }}
      >
        <Navbar onMenuClick={() => setMobileOpen(true)} />
        {/* Only include spacer if navbar was fixed, but it is sticky. We add standard flex layouts */}
        <Box className="flex-1 p-4 sm:p-6 md:p-8">
          <Outlet />
        </Box>
      </Box>
    </Box>
  )
}


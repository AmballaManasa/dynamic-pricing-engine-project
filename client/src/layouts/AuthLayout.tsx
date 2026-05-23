import Box from '@mui/material/Box'
import { Outlet } from 'react-router-dom'
import { motion } from 'framer-motion'

export function AuthLayout() {
  return (
    <Box className="flex min-h-screen w-screen items-center justify-center bg-slate-950 text-gray-100 overflow-y-auto relative select-none">
      {/* Sleek, premium glowing background bubbles */}
      <motion.div 
        animate={{
          scale: [1, 1.2, 1],
          x: [0, 20, 0],
          y: [0, -30, 0]
        }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[-10%] left-[-10%] h-[50%] w-[50%] rounded-full bg-indigo-500/10 blur-[100px] pointer-events-none" 
      />
      <motion.div 
        animate={{
          scale: [1, 1.15, 1],
          x: [0, -30, 0],
          y: [0, 20, 0]
        }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-[-10%] right-[-10%] h-[50%] w-[50%] rounded-full bg-blue-500/10 blur-[100px] pointer-events-none" 
      />
      
      {/* Centered card for LoginPage / RegisterPage */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="relative z-10 w-full max-w-md bg-slate-900/40 backdrop-blur-xl border border-slate-800/80 p-8 sm:p-10 rounded-2xl shadow-2xl flex flex-col justify-center my-8 mx-4"
      >
        <Outlet />
      </motion.div>
    </Box>
  )
}




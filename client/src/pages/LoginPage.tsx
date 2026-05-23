import { useState, type FormEvent } from 'react'
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { motion } from 'framer-motion'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import IconButton from '@mui/material/IconButton'
import Visibility from '@mui/icons-material/Visibility'
import VisibilityOff from '@mui/icons-material/VisibilityOff'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'

import { useAuth } from '@/hooks/useAuth'
import { ROUTES } from '@/routes/paths'
import { getErrorMessage } from '@/utils/errors'

type LocationState = {
  from?: { pathname: string }
}

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  
  // Validation errors
  const [emailError, setEmailError] = useState('')
  const [passwordError, setPasswordError] = useState('')
  
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Forgot Password States
  const [isForgotOpen, setIsForgotOpen] = useState(false)
  const [forgotEmail, setForgotEmail] = useState('')
  const [forgotEmailError, setForgotEmailError] = useState('')
  const [isForgotSubmitting, setIsForgotSubmitting] = useState(false)

  const handleForgotPasswordOpen = () => {
    setIsForgotOpen(true)
    setForgotEmail('')
    setForgotEmailError('')
  }

  const handleForgotPasswordClose = () => {
    if (!isForgotSubmitting) {
      setIsForgotOpen(false)
    }
  }

  const handleForgotPasswordSubmit = async () => {
    if (!forgotEmail) {
      setForgotEmailError('Email address is required')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(forgotEmail)) {
      setForgotEmailError('Please enter a valid email address')
      return
    }
    
    setForgotEmailError('')
    setIsForgotSubmitting(true)
    
    // Simulate sending password reset email
    await new Promise((resolve) => setTimeout(resolve, 1200))
    
    setIsForgotSubmitting(false)
    setIsForgotOpen(false)
    toast.success('Password reset instructions sent to your email!')
  }

  // Validation functions
  const validateForm = (): boolean => {
    let isValid = true
    
    // Email Validation
    if (!email) {
      setEmailError('Email address is required')
      isValid = false
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError('Please enter a valid email address')
      isValid = false
    } else {
      setEmailError('')
    }
    
    // Password Validation
    if (!password) {
      setPasswordError('Password is required')
      isValid = false
    } else if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters long')
      isValid = false
    } else {
      setPasswordError('')
    }
    
    return isValid
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    
    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)
    try {
      const homeRoute = await login({ email, password })
      const redirectTo =
        (location.state as LocationState | null)?.from?.pathname ?? homeRoute

      toast.success('Signed in successfully!')
      navigate(redirectTo, { replace: true })
    } catch (error) {
      toast.error(getErrorMessage(error, 'Login credentials invalid or rejected'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="flex flex-col w-full"
    >
      {/* 1. Dynamic Pricing Engine Heading */}
      <Typography 
        variant="h4" 
        component="h1" 
        className="font-black text-center tracking-tight bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent mb-1"
        sx={{ fontWeight: 900 }}
      >
        Dynamic Pricing Engine
      </Typography>

      {/* 3. Welcome Back Text */}
      <Typography 
        variant="body2" 
        className="text-center text-indigo-400/85 font-bold uppercase tracking-wider text-xs mb-6"
      >
        Welcome Back
      </Typography>

      {/* 2. Sign In Title */}
      <Typography 
        variant="h6" 
        className="font-extrabold text-white text-center mb-6"
        sx={{ fontWeight: 800 }}
      >
        Sign In
      </Typography>

      <Box component="form" onSubmit={handleSubmit} className="w-full flex flex-col gap-5">
        {/* 4. Email Field */}
        <TextField
          label="Email Address"
          type="email"
          variant="outlined"
          fullWidth
          required
          autoComplete="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value)
            if (emailError) setEmailError('')
          }}
          error={!!emailError}
          helperText={emailError}
          sx={{
            '& .MuiOutlinedInput-root': {
              '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.1)' },
              '&:hover fieldset': { borderColor: '#818cf8' },
              '&.Mui-focused fieldset': { borderColor: '#6366f1' },
              color: '#f3f4f6',
              backgroundColor: 'rgba(2, 6, 23, 0.3)',
              borderRadius: '12px',
            },
            '& .MuiInputLabel-root': { color: '#94a3b8' },
            '& .MuiInputLabel-root.Mui-focused': { color: '#818cf8' },
            '& .MuiFormHelperText-root': { color: '#f87171', fontWeight: 600 },
          }}
        />

        {/* 5. Password Field */}
        <TextField
          label="Password"
          type={showPassword ? 'text' : 'password'}
          variant="outlined"
          fullWidth
          required
          autoComplete="current-password"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value)
            if (passwordError) setPasswordError('')
          }}
          error={!!passwordError}
          helperText={passwordError}
          slotProps={{
            input: {
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowPassword(!showPassword)}
                    onMouseDown={(e) => e.preventDefault()}
                    edge="end"
                    sx={{ color: '#94a3b8', '&:hover': { color: '#f3f4f6' } }}
                  >
                    {showPassword ? <VisibilityOff sx={{ fontSize: 20 }} /> : <Visibility sx={{ fontSize: 20 }} />}
                  </IconButton>
                </InputAdornment>
              ),
            }
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.1)' },
              '&:hover fieldset': { borderColor: '#818cf8' },
              '&.Mui-focused fieldset': { borderColor: '#6366f1' },
              color: '#f3f4f6',
              backgroundColor: 'rgba(2, 6, 23, 0.3)',
              borderRadius: '12px',
            },
            '& .MuiInputLabel-root': { color: '#94a3b8' },
            '& .MuiInputLabel-root.Mui-focused': { color: '#818cf8' },
            '& .MuiFormHelperText-root': { color: '#f87171', fontWeight: 600 },
          }}
        />

        {/* 6. Login Button */}
        <Button
          type="submit"
          variant="contained"
          fullWidth
          disabled={isSubmitting}
          sx={{
            mt: 1,
            py: 1.5,
            borderRadius: '12px',
            textTransform: 'none',
            fontWeight: 800,
            fontSize: '0.95rem',
            background: 'linear-gradient(to right, #2563eb, #4f46e5)',
            boxShadow: '0 4px 14px 0 rgba(79, 70, 229, 0.3)',
            transition: 'all 0.2s',
            '&:hover': {
              background: 'linear-gradient(to right, #1d4ed8, #4338ca)',
              boxShadow: '0 6px 20px 0 rgba(79, 70, 229, 0.4)',
              transform: 'translateY(-1px)',
            },
            '&:active': {
              transform: 'translateY(1px)',
            }
          }}
        >
          {isSubmitting ? 'Verifying Credentials...' : 'Sign In'}
        </Button>

        {/* Create an Account Link */}
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
          <motion.div
            whileHover={{ scale: 1.05, y: -1 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 400, damping: 15 }}
          >
            <Link
              component={RouterLink}
              to={ROUTES.register}
              underline="none"
              sx={{
                color: '#818cf8',
                fontWeight: 700,
                fontSize: '0.875rem',
                cursor: 'pointer',
                display: 'inline-block',
                transition: 'color 0.2s ease-in-out',
                '&:hover': {
                  color: '#a5b4fc',
                },
              }}
            >
              Create an Account
            </Link>
          </motion.div>
        </Box>
      </Box>
    </motion.div>
  )
}

import { useState, type FormEvent } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { motion } from 'framer-motion'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import IconButton from '@mui/material/IconButton'
import Visibility from '@mui/icons-material/Visibility'
import VisibilityOff from '@mui/icons-material/VisibilityOff'

import { useAuth } from '@/hooks/useAuth'
import { ROUTES } from '@/routes/paths'
import { getErrorMessage } from '@/utils/errors'

export function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()

  // Form states
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [age, setAge] = useState('')
  const [gender, setGender] = useState('')
  const [role, setRole] = useState('USER')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  // Validation errors state
  const [errors, setErrors] = useState<Record<string, string>>({})
  
  // Interactive view states
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Validation logic
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}
    let isValid = true

    if (!fullName.trim()) {
      newErrors.fullName = 'Full Name is required'
      isValid = false
    }

    if (!email) {
      newErrors.email = 'Email address is required'
      isValid = false
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Please enter a valid email address'
      isValid = false
    }

    if (!age) {
      newErrors.age = 'Age is required'
      isValid = false
    } else {
      const parsedAge = parseInt(age)
      if (isNaN(parsedAge) || parsedAge <= 0 || parsedAge > 120) {
        newErrors.age = 'Enter a valid age (1-120)'
        isValid = false
      }
    }

    if (!gender) {
      newErrors.gender = 'Gender is required'
      isValid = false
    }

    if (!role) {
      newErrors.role = 'Role is required'
      isValid = false
    }

    if (!password) {
      newErrors.password = 'Password is required'
      isValid = false
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters long'
      isValid = false
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = 'Confirmation password is required'
      isValid = false
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match'
      isValid = false
    }

    setErrors(newErrors)
    return isValid
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)
    try {
      await register({
        name: fullName.trim(),
        fullName: fullName.trim(),
        email,
        password,
        age: parseInt(age) || undefined,
        gender,
        role
      })

      toast.success('Account created successfully. Please sign in.')
      navigate(ROUTES.login, { replace: true })
    } catch (error) {
      toast.error(getErrorMessage(error, 'Registration failed. Check details or email conflicts.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  const fieldStyles = {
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
    '& .MuiSelect-select': { color: '#f3f4f6' },
  }

  const dropdownMenuStyles = {
    PaperProps: {
      sx: {
        backgroundColor: '#0f172a',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        '& .MuiMenuItem-root': {
          color: '#e2e8f0',
          fontSize: '0.875rem',
          '&:hover': {
            backgroundColor: 'rgba(99, 102, 241, 0.15)',
          },
          '&.Mui-selected': {
            backgroundColor: 'rgba(99, 102, 241, 0.25)',
            color: '#818cf8',
            '&:hover': {
              backgroundColor: 'rgba(99, 102, 241, 0.35)',
            }
          }
        }
      }
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="w-full flex flex-col justify-center"
    >
      {/* Dynamic Pricing Engine Heading */}
      <Typography 
        variant="h4" 
        component="h1" 
        className="font-black text-center tracking-tight bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent mb-1"
        sx={{ fontWeight: 900 }}
      >
        Dynamic Pricing Engine
      </Typography>

      {/* Welcome Subtext */}
      <Typography 
        variant="body2" 
        className="text-center text-indigo-400/85 font-bold uppercase tracking-wider text-xs mb-5"
      >
        Operator Registration
      </Typography>

      {/* Register Title */}
      <Typography 
        variant="h6" 
        className="font-extrabold text-white text-center mb-5"
        sx={{ fontWeight: 800 }}
      >
        Create Account
      </Typography>

      <Box component="form" onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
        {/* Full Name Field */}
        <TextField
          label="Full Name"
          type="text"
          variant="outlined"
          fullWidth
          required
          autoComplete="name"
          value={fullName}
          onChange={(e) => {
            setFullName(e.target.value)
            if (errors.fullName) setErrors({ ...errors, fullName: '' })
          }}
          error={!!errors.fullName}
          helperText={errors.fullName}
          sx={fieldStyles}
        />

        {/* Email Field */}
        <TextField
          label="Email Address"
          type="email"
          variant="outlined"
          fullWidth
          required
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value)
            if (errors.email) setErrors({ ...errors, email: '' })
          }}
          error={!!errors.email}
          helperText={errors.email}
          sx={fieldStyles}
        />

        <div className="grid grid-cols-2 gap-4">
          {/* Age Field */}
          <TextField
            label="Age"
            type="number"
            variant="outlined"
            fullWidth
            required
            value={age}
            onChange={(e) => {
              setAge(e.target.value)
              if (errors.age) setErrors({ ...errors, age: '' })
            }}
            error={!!errors.age}
            helperText={errors.age}
            slotProps={{ htmlInput: { min: 1, max: 120 } }}
            sx={fieldStyles}
          />

          {/* Gender Field */}
          <TextField
            select
            label="Gender"
            fullWidth
            required
            value={gender}
            onChange={(e) => {
              setGender(e.target.value)
              if (errors.gender) setErrors({ ...errors, gender: '' })
            }}
            error={!!errors.gender}
            helperText={errors.gender}
            sx={fieldStyles}
            slotProps={{ select: { MenuProps: dropdownMenuStyles as any } }}
          >
            <MenuItem value="MALE">Male</MenuItem>
            <MenuItem value="FEMALE">Female</MenuItem>
          </TextField>
        </div>

        {/* Role Field */}
        <TextField
          select
          label="Role"
          fullWidth
          required
          value={role}
          onChange={(e) => {
            setRole(e.target.value)
            if (errors.role) setErrors({ ...errors, role: '' })
          }}
          error={!!errors.role}
          helperText={errors.role}
          sx={fieldStyles}
          slotProps={{ select: { MenuProps: dropdownMenuStyles as any } }}
        >
          <MenuItem value="USER">USER</MenuItem>
          <MenuItem value="ADMIN">ADMIN</MenuItem>
          <MenuItem value="PRICING_MANAGER">PRICING_MANAGER</MenuItem>
        </TextField>

        {/* Password Field */}
        <TextField
          label="Password"
          type={showPassword ? 'text' : 'password'}
          variant="outlined"
          fullWidth
          required
          value={password}
          onChange={(e) => {
            setPassword(e.target.value)
            if (errors.password) setErrors({ ...errors, password: '' })
          }}
          error={!!errors.password}
          helperText={errors.password}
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
          sx={fieldStyles}
        />

        {/* Confirm Password Field */}
        <TextField
          label="Confirm Password"
          type={showConfirmPassword ? 'text' : 'password'}
          variant="outlined"
          fullWidth
          required
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value)
            if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: '' })
          }}
          error={!!errors.confirmPassword}
          helperText={errors.confirmPassword}
          slotProps={{
            input: {
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    onMouseDown={(e) => e.preventDefault()}
                    edge="end"
                    sx={{ color: '#94a3b8', '&:hover': { color: '#f3f4f6' } }}
                  >
                    {showConfirmPassword ? <VisibilityOff sx={{ fontSize: 20 }} /> : <Visibility sx={{ fontSize: 20 }} />}
                  </IconButton>
                </InputAdornment>
              ),
            }
          }}
          sx={fieldStyles}
        />

        {/* Submit action button */}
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
          {isSubmitting ? 'Registering Account...' : 'Register'}
        </Button>

        {/* Sign In link redirection */}
        <Typography variant="body2" className="mt-2 text-center text-gray-400 text-sm font-semibold">
          Already have an account?{' '}
          <Link
            component={RouterLink}
            to={ROUTES.login}
            className="text-indigo-400 font-bold hover:text-indigo-300 transition-colors"
            underline="none"
          >
            Sign In
          </Link>
        </Typography>
      </Box>
    </motion.div>
  )
}



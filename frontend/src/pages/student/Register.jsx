import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { User, Mail, Lock, AlertCircle, Eye, EyeOff, ArrowRight, CheckCircle2 } from 'lucide-react'
import useAuthStore from '../../stores/useAuthStore'

// ─── Zod Schema ──────────────────────────────────────────────────────────────
const registerSchema = z.object({
  first_name: z.string().min(2, 'First name is too short'),
  last_name: z.string().min(2, 'Last name is too short'),
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirm_password: z.string().min(1, 'Please confirm your password'),
}).refine((data) => data.password === data.confirm_password, {
  message: "Passwords don't match",
  path: ['confirm_password'],
})

export default function Register() {
  const navigate = useNavigate()

  // Get functions & state from Zustand
  const { register: registerUser, isLoading, error, clearError } = useAuthStore()

  // UI state
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  // React Hook Form
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      first_name: '',
      last_name: '',
      email: '',
      password: '',
      confirm_password: '',
    },
  })

  // ─── Submit Handler ────────────────────────────────────────────────────────
  const onSubmit = async (data) => {
    clearError()
    const payload = {
      first_name: data.first_name,
      last_name: data.last_name,
      email: data.email,
      password: data.password,
    }

    const { success } = await registerUser(payload)
    if (success) {
      // Redirect to login so the user must explicitly sign in
      navigate('/login', { replace: true, state: { registered: true } })
    }
  }

  return (
    <div className="min-h-screen bg-bg-base relative overflow-hidden flex items-center justify-center p-4">
      {/* ── Background Glow ────────────────────────────────────────────────── */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-indigo-glow-hero mix-blend-screen pointer-events-none opacity-40 blur-[100px]" />
      <div className="absolute inset-0 bg-noise pointer-events-none" />

      {/* ── Main Container ─────────────────────────────────────────────────── */}
      <div className="w-full max-w-[500px] mx-auto z-10 relative">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        >
          <div className="glass-card p-8 sm:p-10 w-full relative">

            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-primary-600 flex items-center justify-center text-white font-display font-bold text-xl shadow-glow">
                FC
              </div>
              <div>
                <h2 className="text-2xl font-display font-semibold text-text-primary leading-tight">Create Account</h2>
                <p className="text-text-secondary text-sm">Join the campus food network.</p>
              </div>
            </div>

            {/* Error Banner */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-6 overflow-hidden rounded-xl bg-danger-bg border border-danger/20"
                >
                  <div className="p-4 flex gap-3 text-danger-light text-sm">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <p>{error}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

              {/* Name Row */}
              <div className="grid grid-cols-2 gap-4">
                {/* First Name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-text-secondary ml-1 uppercase tracking-wide">First Name</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-text-muted">
                      <User className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      {...register('first_name')}
                      placeholder="Jane"
                      className="input-field pl-9"
                      disabled={isLoading}
                    />
                  </div>
                  {errors.first_name && (
                    <p className="text-xs text-danger-light ml-1">{errors.first_name.message}</p>
                  )}
                </div>

                {/* Last Name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-text-secondary ml-1 uppercase tracking-wide">Last Name</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-text-muted">
                      <User className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      {...register('last_name')}
                      placeholder="Doe"
                      className="input-field pl-9"
                      disabled={isLoading}
                    />
                  </div>
                  {errors.last_name && (
                    <p className="text-xs text-danger-light ml-1">{errors.last_name.message}</p>
                  )}
                </div>
              </div>

              {/* Email Field */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-text-secondary ml-1 uppercase tracking-wide">IIT (ISM) Email</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-text-muted">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    {...register('email')}
                    placeholder="22jeXXXX@iitism.ac.in"
                    className="input-field pl-9"
                    disabled={isLoading}
                  />
                </div>
                {errors.email && (
                  <p className="text-xs text-danger-light ml-1">{errors.email.message}</p>
                )}
              </div>

              {/* Password Field */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-text-secondary ml-1 uppercase tracking-wide">Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-text-muted">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    {...register('password')}
                    placeholder="Create a strong password"
                    className="input-field pl-9 pr-10"
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-text-muted hover:text-text-secondary transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-xs text-danger-light ml-1">{errors.password.message}</p>
                )}
              </div>

              {/* Confirm Password Field */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-text-secondary ml-1 uppercase tracking-wide">Confirm Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-text-muted">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    {...register('confirm_password')}
                    placeholder="Repeat your password"
                    className="input-field pl-9 pr-10"
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-text-muted hover:text-text-secondary transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.confirm_password && (
                  <p className="text-xs text-danger-light ml-1">{errors.confirm_password.message}</p>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="btn-primary w-full mt-6 group"
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Creating account...
                  </span>
                ) : (
                  <>
                    Create Account
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 text-center text-sm text-text-secondary border-t border-border pt-6">
              Already have an account?{' '}
              <Link to="/login" className="text-primary hover:text-primary-light font-semibold transition-colors">
                Sign in here
              </Link>
            </div>

          </div>
        </motion.div>
      </div>
    </div>
  )
}

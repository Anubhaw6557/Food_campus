import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Lock, AlertCircle, Eye, EyeOff, ArrowRight, CheckCircle2 } from 'lucide-react'
import useAuthStore from '../../stores/useAuthStore'

// ─── Zod Schema ──────────────────────────────────────────────────────────────
const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()

  // Get functions & state from Zustand
  const { login, isLoading, error, clearError } = useAuthStore()

  // Where to redirect after login (default to food-courts)
  const from = location.state?.from?.pathname || '/food-courts'
  // Flag set by Register page on successful registration
  const justRegistered = location.state?.registered === true

  // UI state
  const [showPassword, setShowPassword] = useState(false)

  // React Hook Form
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  // ─── Submit Handler ────────────────────────────────────────────────────────
  const onSubmit = async (data) => {
    clearError()
    const { success, user } = await login(data)
    if (success) {
      // route appropriately if not relying on global App.jsx redirect logic
      if (user.role === 'ADMIN') navigate('/admin', { replace: true })
      else if (user.role === 'DELIVERY_AGENT') navigate('/agent', { replace: true })
      else navigate(from, { replace: true })
    }
  }

  return (
    <div className="min-h-screen bg-bg-base relative overflow-hidden flex items-center justify-center p-4">
      {/* ── Background Glow ────────────────────────────────────────────────── */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-indigo-glow-hero mix-blend-screen pointer-events-none opacity-50 blur-3xl" />
      <div className="absolute inset-0 bg-noise pointer-events-none" />

      {/* ── Main Container ─────────────────────────────────────────────────── */}
      <div className="w-full max-w-[1000px] mx-auto grid lg:grid-cols-2 gap-12 lg:gap-24 items-center z-10 relative">

        {/* Left Column: Branding / Marketing text */}
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="hidden lg:flex flex-col gap-6"
        >
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-primary-600 flex items-center justify-center text-white font-display font-bold text-2xl shadow-glow">
            FC
          </div>
          <h1 className="text-5xl xl:text-6xl font-display font-bold leading-[1.1]">
            Welcome back to <br />
            <span className="text-gradient-orange mt-2 block">Food Campus</span>
          </h1>
          <p className="text-text-secondary text-lg max-w-md">
            IIT Dhanbad's premium food ordering platform. Get meals from RD, Boudi, and other food courts delivered fast.
          </p>

          <div className="flex gap-4 mt-8">
            <div className="glass px-6 py-4 rounded-2xl flex-1 border-gradient-orange">
              <div className="text-primary font-bold text-2xl mb-1">10+</div>
              <div className="text-text-secondary text-sm">Campus Vendors</div>
            </div>
            <div className="glass px-6 py-4 rounded-2xl flex-1 border-gradient-orange">
              <div className="text-success font-bold text-2xl mb-1">&lt;30m</div>
              <div className="text-text-secondary text-sm">Average Delivery</div>
            </div>
          </div>
        </motion.div>

        {/* Right Column: Form Card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: 'easeOut' }}
        >
          <div className="glass-card p-8 sm:p-10 w-full max-w-[440px] mx-auto lg:mx-0 relative">

            {/* Mobile-only logo */}
            <div className="lg:hidden w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-primary-600 flex items-center justify-center text-white font-display font-bold text-xl mb-6 shadow-glow">
              FC
            </div>

            <h2 className="text-2xl font-display font-semibold mb-2 text-text-primary">Sign In</h2>
            <p className="text-text-secondary text-sm mb-8">
              Enter your credentials to access your account.
            </p>

            {/* Registration success banner */}
            {justRegistered && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-5 p-4 rounded-xl bg-success/10 border border-success/30 flex gap-3 text-sm"
              >
                <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-success">Account created successfully! 🎉</p>
                  <p className="text-success/70 text-xs mt-0.5">Please sign in to explore food courts and place orders.</p>
                </div>
              </motion.div>
            )}

            {/* Error Banner */}
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mb-6 p-4 rounded-xl bg-danger-bg border border-danger/20 flex gap-3 text-danger-light text-sm"
              >
                <AlertCircle className="w-5 h-5 shrink-0" />
                <p>{error}</p>
              </motion.div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

              {/* Email Field */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-text-secondary ml-1">IIT (ISM) Email</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-text-muted">
                    <Mail className="w-5 h-5" />
                  </div>
                  <input
                    type="email"
                    {...register('email')}
                    placeholder="22jeXXXX@iitism.ac.in"
                    className="input-field pl-11"
                    disabled={isLoading}
                  />
                </div>
                {errors.email && (
                  <p className="text-xs text-danger-light ml-1">{errors.email.message}</p>
                )}
              </div>

              {/* Password Field */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between ml-1">
                  <label className="text-sm font-medium text-text-secondary">Password</label>
                  <button type="button" className="text-xs text-primary hover:text-primary-light transition-colors">
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-text-muted">
                    <Lock className="w-5 h-5" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    {...register('password')}
                    placeholder="••••••••"
                    className="input-field pl-11 pr-11"
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-text-muted hover:text-text-secondary transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-xs text-danger-light ml-1">{errors.password.message}</p>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="btn-primary w-full mt-4 group"
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Signing in...
                  </span>
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 text-center text-sm text-text-secondary">
              Don't have an account?{' '}
              <Link to="/register" className="text-primary hover:text-primary-light font-semibold transition-colors">
                Create an account
              </Link>
            </div>

          </div>
        </motion.div>
      </div>
    </div>
  )
}

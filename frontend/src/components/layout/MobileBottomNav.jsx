import { NavLink, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Home, Heart, ShoppingBag, User } from 'lucide-react'
import useAuthStore from '../../stores/useAuthStore'

// ─── Nav Items ────────────────────────────────────────────────────────────────
const NAV_ITEMS = [
    { to: '/', label: 'Home', Icon: Home },
    { to: '/favourites', label: 'Favourites', Icon: Heart },
    { to: '/orders', label: 'Orders', Icon: ShoppingBag },
    { to: '/profile', label: 'Profile', Icon: User },
]

// ─── Single Tab ───────────────────────────────────────────────────────────────
function NavTab({ to, label, Icon, exact }) {
    const location = useLocation()
    const isActive = exact
        ? location.pathname === to
        : location.pathname.startsWith(to)

    return (
        <NavLink
            to={to}
            end={exact}
            className="relative flex flex-col items-center justify-center flex-1 py-2 gap-0.5 group"
        >
            {/* Active background pill */}
            <AnimatePresence>
                {isActive && (
                    <motion.div
                        layoutId="mobile-nav-active"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        className="absolute inset-x-2 top-1.5 bottom-1.5 rounded-2xl bg-primary/12 border border-primary/20"
                    />
                )}
            </AnimatePresence>

            {/* Icon */}
            <motion.div
                animate={{ y: isActive ? -1 : 0 }}
                transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                className="relative z-10"
            >
                <Icon
                    size={22}
                    strokeWidth={isActive ? 2.2 : 1.7}
                    className={`transition-colors duration-200 ${isActive ? 'text-primary' : 'text-text-muted group-hover:text-text-secondary'
                        }`}
                />
                {/* Dot indicator on active */}
                {isActive && (
                    <motion.span
                        layoutId="mobile-nav-dot"
                        className="absolute -top-1 -right-1 w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_6px_rgba(255,87,34,0.8)]"
                    />
                )}
            </motion.div>

            {/* Label */}
            <span
                className={`text-[10px] font-semibold tracking-wide transition-colors duration-200 relative z-10 ${isActive ? 'text-primary' : 'text-text-muted group-hover:text-text-secondary'
                    }`}
            >
                {label}
            </span>
        </NavLink>
    )
}

// ─── Mobile Bottom Nav ────────────────────────────────────────────────────────
export default function MobileBottomNav() {
    const isAuthenticated = useAuthStore((s) => s.isAuthenticated)

    if (!isAuthenticated) return null

    return (
        <motion.nav
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30, delay: 0.1 }}
            className="md:hidden fixed bottom-0 left-0 right-0 z-50"
            style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        >
            {/* Glassmorphism card */}
            <div
                className="mx-3 mb-3 rounded-2xl border border-white/8 flex items-stretch overflow-hidden"
                style={{
                    background: 'linear-gradient(135deg, rgba(22,22,26,0.95) 0%, rgba(16,16,20,0.97) 100%)',
                    backdropFilter: 'blur(24px)',
                    WebkitBackdropFilter: 'blur(24px)',
                    boxShadow: '0 -4px 32px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.04), 0 8px 32px rgba(0,0,0,0.3)',
                }}
            >
                {NAV_ITEMS.map(({ to, label, Icon }) => (
                    <NavTab
                        key={to}
                        to={to}
                        label={label}
                        Icon={Icon}
                        exact={to === '/'}
                    />
                ))}
            </div>
        </motion.nav>
    )
}

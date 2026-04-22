import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useState, useRef, useEffect } from 'react'
import { ShoppingCart, User, LogOut, ChevronDown, Menu, X, Sun, Moon, Bell } from 'lucide-react'
import useAuthStore from '../../stores/useAuthStore'
import useCartStore from '../../stores/useCartStore'
import useThemeStore from '../../stores/useThemeStore'
import { getFullImageUrl } from '../../utils/image'
import NotificationPopover from '../common/NotificationPopover'
import { useNotifications } from '../../hooks/useNotifications'

export default function Navbar() {
    const { user, isAuthenticated, logout, isAdmin, isDeliveryAgent } = useAuthStore()
    const itemCount = useCartStore((s) => s.itemCount())
    const { theme, toggleTheme } = useThemeStore()
    const navigate = useNavigate()
    const { data: notifications = [] } = useNotifications()
    const unreadCount = notifications.filter(n => !n.is_read).length

    const [isScrolled, setIsScrolled] = useState(false)
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
    const [isDropdownOpen, setIsDropdownOpen] = useState(false)
    const [isNotifOpen, setIsNotifOpen] = useState(false)
    const dropdownRef = useRef(null)

    // Scroll effect for glass background
    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 20)
        window.addEventListener('scroll', handleScroll)
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    // Click outside to close profile dropdown
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setIsDropdownOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    const handleLogout = async () => {
        await logout()
        setIsDropdownOpen(false)
        setIsMobileMenuOpen(false)
        navigate('/login')
    }

    return (
        <nav
            className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'glass border-b border-border shadow-md py-3' : 'bg-transparent py-5'
                }`}
        >
            <div className="max-w-[1200px] mx-auto px-4 md:px-6 flex items-center justify-between">

                {/* Brand / Logo */}
                <Link to="/" className="flex items-center gap-3 z-50">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary-600 flex items-center justify-center text-white font-display font-bold shadow-glow-sm">
                        FC
                    </div>
                    <span className="font-display font-bold text-xl tracking-tight hidden sm:block text-text-primary">
                        Food Campus
                    </span>
                </Link>

                {/* Desktop Navigation */}
                <div className="hidden md:flex items-center gap-8">
                    <Link to="/food-courts" className="text-sm font-medium text-text-secondary hover:text-text-primary transition-colors">
                        Food Courts
                    </Link>
                    <Link to="/orders" className="text-sm font-medium text-text-secondary hover:text-text-primary transition-colors">
                        My Orders
                    </Link>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-3 border-l border-border pl-8">

                        {/* 🌓 Theme Toggle Button */}
                        <motion.button
                            onClick={toggleTheme}
                            whileTap={{ scale: 0.88, rotate: 15 }}
                            whileHover={{ scale: 1.08 }}
                            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                            className="relative w-9 h-9 flex items-center justify-center rounded-full border border-border bg-bg-surface hover:bg-bg-elevated text-text-secondary hover:text-white transition-colors shadow-sm"
                        >
                            <AnimatePresence mode="wait" initial={false}>
                                {theme === 'dark' ? (
                                    <motion.span key="sun"
                                        initial={{ opacity: 0, rotate: -30 }}
                                        animate={{ opacity: 1, rotate: 0 }}
                                        exit={{ opacity: 0, rotate: 30 }}
                                        transition={{ duration: 0.18 }}
                                        className="absolute"
                                    >
                                        <Sun className="w-4 h-4 text-yellow-400" />
                                    </motion.span>
                                ) : (
                                    <motion.span key="moon"
                                        initial={{ opacity: 0, rotate: 30 }}
                                        animate={{ opacity: 1, rotate: 0 }}
                                        exit={{ opacity: 0, rotate: -30 }}
                                        transition={{ duration: 0.18 }}
                                        className="absolute"
                                    >
                                        <Moon className="w-4 h-4 text-indigo-400" />
                                    </motion.span>
                                )}
                            </AnimatePresence>
                        </motion.button>

                        {/* Cart Button (Always visible unless admin/agent) */}
                        {!isAdmin() && !isDeliveryAgent() && (
                            <Link to="/cart" className="relative p-2 rounded-full hover:bg-bg-elevated transition-colors text-text-secondary hover:text-white group">
                                <ShoppingCart className="w-5 h-5" />
                                {itemCount > 0 && (
                                    <span className="absolute top-0 right-0 w-4 h-4 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center border-2 border-bg-base transform group-hover:scale-110 transition-transform">
                                        {itemCount}
                                    </span>
                                )}
                            </Link>
                        )}

                        {isAuthenticated ? (
                            <>
                                {/* Notification Bell Desktop */}
                                <div className="relative">
                                    <button
                                        onClick={() => setIsNotifOpen(!isNotifOpen)}
                                        className="relative p-2 rounded-full hover:bg-bg-elevated transition-colors text-text-secondary hover:text-white"
                                    >
                                        <Bell className="w-5 h-5" />
                                        {unreadCount > 0 && (
                                            <span className="absolute top-0 right-0 w-4 h-4 rounded-full bg-danger text-white text-[10px] font-bold flex items-center justify-center border-2 border-bg-base transform hover:scale-110 transition-transform">
                                                {unreadCount}
                                            </span>
                                        )}
                                    </button>
                                    {isNotifOpen && (
                                        <NotificationPopover onClose={() => setIsNotifOpen(false)} isMobile={false} />
                                    )}
                                </div>

                                {/* Profile Dropdown */}
                                <div className="relative" ref={dropdownRef}>
                                    <button
                                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                        className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full border border-border hover:border-border-hover bg-bg-surface hover:bg-bg-elevated transition-all"
                                    >
                                        <div className="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-xs uppercase">
                                            {user?.first_name?.[0] || user?.email?.[0] || 'U'}
                                        </div>
                                        <span className="text-sm font-medium max-w-[100px] truncate">
                                            {user?.first_name || 'User'}
                                        </span>
                                        <ChevronDown className={`w-4 h-4 text-text-muted transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                                    </button>

                                    <AnimatePresence>
                                        {isDropdownOpen && (
                                            <motion.div
                                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                                transition={{ duration: 0.15 }}
                                                className="absolute right-0 mt-2 w-56 glass-card border border-border overflow-hidden origin-top-right shadow-card"
                                            >
                                                <div className="p-4 border-b border-border bg-bg-elevated">
                                                    <p className="font-semibold text-sm">{useAuthStore.getState().getFullName()}</p>
                                                    <p className="text-xs text-text-secondary truncate mt-0.5">{user?.email}</p>
                                                </div>
                                                <div className="p-2 space-y-1">
                                                    <Link
                                                        to="/profile"
                                                        onClick={() => setIsDropdownOpen(false)}
                                                        className="flex items-center gap-3 px-3 py-2 text-sm text-text-secondary hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                                                    >
                                                        <User className="w-4 h-4" /> Profile Details
                                                    </Link>
                                                    {isAdmin() && (
                                                        <Link
                                                            to="/admin"
                                                            onClick={() => setIsDropdownOpen(false)}
                                                            className="flex items-center gap-3 px-3 py-2 text-sm text-primary hover:bg-primary/10 rounded-lg transition-colors font-medium"
                                                        >
                                                            Admin Dashboard
                                                        </Link>
                                                    )}
                                                    {isDeliveryAgent() && (
                                                        <Link
                                                            to="/agent"
                                                            onClick={() => setIsDropdownOpen(false)}
                                                            className="flex items-center gap-3 px-3 py-2 text-sm text-primary hover:bg-primary/10 rounded-lg transition-colors font-medium"
                                                        >
                                                            Agent Dashboard
                                                        </Link>
                                                    )}
                                                    <button
                                                        onClick={handleLogout}
                                                        className="w-full flex items-center gap-3 px-3 py-2 text-sm text-danger-light hover:bg-danger-bg rounded-lg transition-colors"
                                                    >
                                                        <LogOut className="w-4 h-4" /> Sign Out
                                                    </button>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className="text-sm font-semibold text-text-secondary hover:text-white transition-colors">
                                    Log in
                                </Link>
                                <Link to="/register" className="btn-primary text-xs py-2 px-4 rounded-lg">
                                    Sign up
                                </Link>
                            </>
                        )}
                    </div>
                </div>

                {/* Mobile Icons & Menu Toggle */}
                <div className="md:hidden flex items-center gap-2 z-50">
                    {/* 🌓 Mobile Theme Toggle */}
                    <motion.button
                        onClick={toggleTheme}
                        whileTap={{ scale: 0.85 }}
                        className="p-2 rounded-full hover:bg-bg-elevated transition-colors text-text-secondary hover:text-white"
                        title={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
                    >
                        {theme === 'dark'
                            ? <Sun className="w-5 h-5 text-yellow-400" />
                            : <Moon className="w-5 h-5 text-indigo-400" />
                        }
                    </motion.button>
                    {!isAdmin() && !isDeliveryAgent() && (
                        <Link to="/cart" className="relative p-2 rounded-full hover:bg-bg-elevated transition-colors text-text-secondary hover:text-white group">
                            <ShoppingCart className="w-5 h-5" />
                            {itemCount > 0 && (
                                <span className="absolute top-0 right-0 w-4 h-4 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center border-2 border-bg-base transform group-hover:scale-110 transition-transform">
                                    {itemCount}
                                </span>
                            )}
                        </Link>
                    )}
                    {isAuthenticated && (
                        <>
                            <button
                                onClick={() => setIsNotifOpen(true)}
                                className="relative p-2 rounded-full hover:bg-bg-elevated transition-colors text-text-secondary hover:text-white"
                            >
                                <Bell className="w-5 h-5" />
                                {unreadCount > 0 && (
                                    <span className="absolute top-0 right-0 w-4 h-4 rounded-full bg-danger text-white text-[10px] font-bold flex items-center justify-center border-2 border-bg-base transform hover:scale-110 transition-transform">
                                        {unreadCount}
                                    </span>
                                )}
                            </button>
                            {isNotifOpen && (
                                <NotificationPopover onClose={() => setIsNotifOpen(false)} isMobile={true} />
                            )}
                        </>
                    )}
                    <button
                        className="p-2 text-text-secondary hover:text-white relative"
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    >
                        {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                </div>

            </div>

            {/* Mobile Menu Overlay */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: '100vh' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="absolute top-0 left-0 right-0 bg-bg-base border-b border-border overflow-hidden md:hidden"
                        style={{ top: '100%' }}
                    >
                        <div className="p-6 flex flex-col gap-6 h-[calc(100vh-70px)]">
                            <Link to="/food-courts" onClick={() => setIsMobileMenuOpen(false)} className="text-xl font-display font-medium border-b border-border pb-4">
                                Food Courts
                            </Link>
                            <Link to="/orders" onClick={() => setIsMobileMenuOpen(false)} className="text-xl font-display font-medium border-b border-border pb-4">
                                My Orders
                            </Link>

                            <div className="mt-auto">
                                {isAuthenticated ? (
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-3 mb-6 p-4 rounded-xl bg-bg-elevated border border-border">
                                            <div className="w-10 h-10 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold">
                                                {user?.first_name?.[0] || 'U'}
                                            </div>
                                            <div>
                                                <p className="font-semibold">{useAuthStore.getState().getFullName()}</p>
                                                <p className="text-xs text-text-secondary">{user?.email}</p>
                                            </div>
                                        </div>
                                        <button onClick={handleLogout} className="w-full btn-ghost border-danger/30 text-danger-light hover:bg-danger-bg justify-center py-3">
                                            Sign Out
                                        </button>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-2 gap-4">
                                        <Link to="/login" onClick={() => setIsMobileMenuOpen(false)} className="btn-ghost py-3 w-full">
                                            Log in
                                        </Link>
                                        <Link to="/register" onClick={() => setIsMobileMenuOpen(false)} className="btn-primary py-3 w-full">
                                            Sign up
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    )
}

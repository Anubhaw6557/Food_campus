import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useEffect, lazy, Suspense } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import useAuthStore from './stores/useAuthStore'
import useThemeStore from './stores/useThemeStore'
import MainLayout from './components/layout/MainLayout'

// ─── Lazy-loaded pages (will be created in Phase 2+) ─────────────────────────
// Student / public
const Home = lazy(() => import('./pages/student/Home'))
const FoodCourts = lazy(() => import('./pages/student/FoodCourts'))
const FoodCourt = lazy(() => import('./pages/student/FoodCourt'))
const ShopDetail = lazy(() => import('./pages/student/ShopDetail'))
const Cart = lazy(() => import('./pages/student/Cart'))
const Checkout = lazy(() => import('./pages/student/Checkout'))
const Orders = lazy(() => import('./pages/student/Orders'))
const OrderDetail = lazy(() => import('./pages/student/OrderDetail'))
const Profile = lazy(() => import('./pages/student/Profile'))
const Favourites = lazy(() => import('./pages/student/Favourites'))
const OrderTracking = lazy(() => import('./pages/student/OrderTracking'))
const OrderSuccess = lazy(() => import('./pages/student/OrderSuccess'))
const Login = lazy(() => import('./pages/student/Login'))
const Register = lazy(() => import('./pages/student/Register'))

// Admin
const AdminDashboard = lazy(() => import('./pages/admin/Dashboard'))
const AdminFoodCourts = lazy(() => import('./pages/admin/FoodCourts'))
const AdminShops = lazy(() => import('./pages/admin/ShopManagement'))
const AdminMenu = lazy(() => import('./pages/admin/MenuManagement'))
const AdminOrders = lazy(() => import('./pages/admin/Orders'))
const AdminUsers = lazy(() => import('./pages/admin/Users'))
const AdminDelivery = lazy(() => import('./pages/admin/Delivery'))

// Vendor
const VendorDashboard = lazy(() => import('./pages/vendor/Dashboard'))
const VendorMenu = lazy(() => import('./pages/vendor/MenuManagement'))
const VendorOrders = lazy(() => import('./pages/vendor/Orders'))

// Delivery Agent
const AgentDashboard = lazy(() => import('./pages/agent/Dashboard'))
const AgentAssignments = lazy(() => import('./pages/agent/Assignments'))
const AgentAvailability = lazy(() => import('./pages/agent/Availability'))
const AgentActiveDelivery = lazy(() => import('./pages/agent/ActiveDelivery'))
const AgentLiveTracking = lazy(() => import('./pages/agent/LiveTracking'))
const AgentHistory = lazy(() => import('./pages/agent/History'))
const AgentEarnings = lazy(() => import('./pages/agent/Earnings'))

// ─── Route Guards ─────────────────────────────────────────────────────────────
function RequireAuth({ children }) {
    const { isAuthenticated, isLoading } = useAuthStore()
    const location = useLocation()

    if (isLoading) return <PageLoader />
    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />
    }
    return children
}

function RequireAdmin({ children }) {
    const { isAuthenticated, isAdmin } = useAuthStore()
    const location = useLocation()

    if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />
    if (!isAdmin()) return <Navigate to="/" replace />
    return children
}

function RequireAgent({ children }) {
    const { isAuthenticated, isDeliveryAgent } = useAuthStore()
    const location = useLocation()

    if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />
    if (!isDeliveryAgent()) return <Navigate to="/" replace />
    return children
}

function RequireVendor({ children }) {
    const { isAuthenticated, isVendor } = useAuthStore()
    const location = useLocation()

    if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />
    if (!isVendor()) return <Navigate to="/" replace />
    return children
}

/**
 * If the user is already logged in and navigates to /login or /register,
 * redirect them to the appropriate dashboard.
 */
function RedirectIfAuthenticated({ children }) {
    const { isAuthenticated, isAdmin, isDeliveryAgent, isVendor } = useAuthStore()

    if (isAuthenticated) {
        if (isAdmin()) return <Navigate to="/admin" replace />
        if (isDeliveryAgent()) return <Navigate to="/agent" replace />
        if (isVendor()) return <Navigate to="/vendor" replace />
        return <Navigate to="/" replace />
    }
    return children
}

// ─── Page Loader ──────────────────────────────────────────────────────────────
function PageLoader() {
    return (
        <div className="min-h-screen bg-bg-base flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
                {/* Spinning brand logo */}
                <div className="relative w-16 h-16">
                    <div className="absolute inset-0 rounded-2xl bg-primary/20 animate-pulse" />
                    <div
                        className="absolute inset-1 rounded-xl bg-gradient-to-br from-primary to-primary-600 flex items-center justify-center text-white font-display font-bold text-xl"
                    >
                        FC
                    </div>
                    {/* Spinner ring */}
                    <svg
                        className="absolute -inset-1 w-[72px] h-[72px] animate-spin-slow"
                        viewBox="0 0 72 72"
                        fill="none"
                    >
                        <circle cx="36" cy="36" r="34" stroke="rgba(255,87,34,0.3)" strokeWidth="2" />
                        <path
                            d="M36 2 a34 34 0 0 1 34 34"
                            stroke="#6366F1"
                            strokeWidth="2"
                            strokeLinecap="round"
                        />
                    </svg>
                </div>
                <p className="text-text-secondary text-sm font-body animate-pulse">Loading…</p>
            </div>
        </div>
    )
}

// ─── Page transition wrapper ──────────────────────────────────────────────────
const pageVariants = {
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.25, ease: 'easeOut' } },
    exit: { opacity: 0, y: -8, transition: { duration: 0.15, ease: 'easeIn' } },
}

function PageWrapper({ children }) {
    return (
        <motion.div
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
        >
            {children}
        </motion.div>
    )
}

// ─── 404 Page ─────────────────────────────────────────────────────────────────
function NotFound() {
    return (
        <div className="min-h-screen bg-bg-base flex items-center justify-center px-4">
            <div className="text-center space-y-6 max-w-md">
                <div className="text-8xl font-display font-bold text-gradient-orange">404</div>
                <h1 className="text-2xl font-display text-text-primary">Page not found</h1>
                <p className="text-text-secondary">
                    The page you're looking for doesn't exist or has been moved.
                </p>
                <a href="/" className="btn-primary inline-flex">
                    Back to Home
                </a>
            </div>
        </div>
    )
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
    const location = useLocation()
    const fetchMe = useAuthStore((s) => s.fetchMe)
    const initTheme = useThemeStore((s) => s.initTheme)

    // Sync server session → local state on every app mount / refresh
    // Also restore the user's saved theme preference from localStorage
    useEffect(() => {
        fetchMe()
        initTheme()
    }, [fetchMe, initTheme])

    return (
        <Suspense fallback={<PageLoader />}>
            {/* AnimatePresence moved inside PageWrapper component logic or kept simple here without the strict location key that forces layout unmounts */}
            <Routes location={location}>

                {/* ── Routes wrapped in MainLayout (Navbar + Footer) ────────────────── */}
                <Route element={<MainLayout />}>
                    <Route path="/" element={<PageWrapper><Home /></PageWrapper>} />
                    <Route path="/food-courts" element={<RequireAuth><PageWrapper><FoodCourts /></PageWrapper></RequireAuth>} />
                    <Route path="/food-courts/:id" element={<RequireAuth><PageWrapper><FoodCourt /></PageWrapper></RequireAuth>} />
                    <Route path="/food-courts/:foodCourtId/shops/:shopId" element={<RequireAuth><PageWrapper><ShopDetail /></PageWrapper></RequireAuth>} />

                    <Route path="/cart" element={<RequireAuth><PageWrapper><Cart /></PageWrapper></RequireAuth>} />
                    <Route path="/checkout" element={<RequireAuth><PageWrapper><Checkout /></PageWrapper></RequireAuth>} />
                    <Route path="/orders" element={<RequireAuth><PageWrapper><Orders /></PageWrapper></RequireAuth>} />
                    <Route path="/orders/:orderId" element={<RequireAuth><PageWrapper><OrderDetail /></PageWrapper></RequireAuth>} />
                    <Route path="/orders/:orderId/track" element={<RequireAuth><PageWrapper><OrderTracking /></PageWrapper></RequireAuth>} />
                    <Route path="/order-success/:id" element={<RequireAuth><PageWrapper><OrderSuccess /></PageWrapper></RequireAuth>} />
                    <Route path="/profile" element={<RequireAuth><PageWrapper><Profile /></PageWrapper></RequireAuth>} />
                    <Route path="/favourites" element={<RequireAuth><PageWrapper><Favourites /></PageWrapper></RequireAuth>} />
                </Route>

                {/* ── Auth Routes (No Navbar) ───────────────────────────────────────── */}
                <Route
                    path="/login"
                    element={
                        <RedirectIfAuthenticated>
                            <PageWrapper><Login /></PageWrapper>
                        </RedirectIfAuthenticated>
                    }
                />
                <Route
                    path="/register"
                    element={
                        <RedirectIfAuthenticated>
                            <PageWrapper><Register /></PageWrapper>
                        </RedirectIfAuthenticated>
                    }
                />

                {/* ── Admin routes ────────────────────────────────────────────── */}
                <Route
                    path="/admin"
                    element={<RequireAdmin><PageWrapper><AdminDashboard /></PageWrapper></RequireAdmin>}
                />
                <Route
                    path="/admin/food-courts"
                    element={<RequireAdmin><PageWrapper><AdminFoodCourts /></PageWrapper></RequireAdmin>}
                />
                <Route
                    path="/admin/shops"
                    element={<RequireAdmin><PageWrapper><AdminShops /></PageWrapper></RequireAdmin>}
                />
                <Route
                    path="/admin/menu"
                    element={<RequireAdmin><PageWrapper><AdminMenu /></PageWrapper></RequireAdmin>}
                />
                <Route
                    path="/admin/orders"
                    element={<RequireAdmin><PageWrapper><AdminOrders /></PageWrapper></RequireAdmin>}
                />
                <Route
                    path="/admin/users"
                    element={<RequireAdmin><PageWrapper><AdminUsers /></PageWrapper></RequireAdmin>}
                />
                <Route
                    path="/admin/delivery"
                    element={<RequireAdmin><PageWrapper><AdminDelivery /></PageWrapper></RequireAdmin>}
                />

                {/* ── Vendor routes ───────────────────────────────────────────── */}
                <Route
                    path="/vendor"
                    element={<RequireVendor><PageWrapper><VendorDashboard /></PageWrapper></RequireVendor>}
                />
                <Route
                    path="/vendor/menu"
                    element={<RequireVendor><PageWrapper><VendorMenu /></PageWrapper></RequireVendor>}
                />
                <Route
                    path="/vendor/orders"
                    element={<RequireVendor><PageWrapper><VendorOrders /></PageWrapper></RequireVendor>}
                />

                {/* ── Delivery Agent routes ───────────────────────────────────── */}
                <Route
                    path="/agent"
                    element={<RequireAgent><PageWrapper><AgentDashboard /></PageWrapper></RequireAgent>}
                />
                <Route
                    path="/agent/availability"
                    element={<RequireAgent><PageWrapper><AgentAvailability /></PageWrapper></RequireAgent>}
                />
                <Route
                    path="/agent/delivery/:assignmentId"
                    element={<RequireAgent><PageWrapper><AgentActiveDelivery /></PageWrapper></RequireAgent>}
                />
                <Route
                    path="/agent/tracking/:assignmentId"
                    element={<RequireAgent><PageWrapper><AgentLiveTracking /></PageWrapper></RequireAgent>}
                />
                <Route
                    path="/agent/history"
                    element={<RequireAgent><PageWrapper><AgentHistory /></PageWrapper></RequireAgent>}
                />
                <Route
                    path="/agent/earnings"
                    element={<RequireAgent><PageWrapper><AgentEarnings /></PageWrapper></RequireAgent>}
                />
                <Route
                    path="/agent/assignments"
                    element={<RequireAgent><PageWrapper><AgentAssignments /></PageWrapper></RequireAgent>}
                />

                {/* ── Fallback ────────────────────────────────────────────────── */}
                <Route path="*" element={<PageWrapper><NotFound /></PageWrapper>} />

            </Routes>
        </Suspense>
    )
}

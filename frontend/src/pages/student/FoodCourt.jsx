import { useState, useMemo, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
    ChevronRight, Search, MapPin, Store, Star, ArrowLeft,
    X, HelpCircle
} from 'lucide-react'
import { useFoodCourt } from '../../hooks/useFoodCourts'
import { useShops } from '../../hooks/useShops'
import ShopCard from '../../components/common/ShopCard'
import { getFullImageUrl } from '../../utils/image'

function FoodCourtSkeleton() {
    return (
        <div className="min-h-screen bg-bg-base relative overflow-x-hidden">
            {/* Header Skeleton */}
            <div className="relative h-[45vh] bg-bg-surface overflow-hidden">
                <div className="absolute inset-0 skeleton" />
                <div className="absolute inset-0 bg-gradient-to-t from-bg-base via-bg-base/80 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12 z-10">
                    <div className="w-1/3 h-10 skeleton mb-4" />
                    <div className="w-2/3 h-4 skeleton" />
                </div>
            </div>

            <div className="max-w-[1200px] mx-auto px-4 md:px-6 relative z-10 pb-20">
                {/* Sticky Filter Bar Skeleton */}
                <div className="bg-bg-surface/80 backdrop-blur-xl border border-border p-4 rounded-2xl flex gap-4 my-8">
                    <div className="w-48 h-10 skeleton rounded-xl" />
                    <div className="w-32 h-10 skeleton rounded-xl" />
                    <div className="w-32 h-10 skeleton rounded-xl" />
                </div>

                {/* Grid Skeleton */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="glass-card h-[300px] w-full skeleton" />
                    ))}
                </div>
            </div>
        </div>
    )
}

function ErrorState({ message, onRetry, onBack }) {
    return (
        <div className="min-h-screen bg-bg-base flex flex-col items-center justify-center p-6 text-center">
            <div className="w-24 h-24 rounded-full bg-danger/10 text-danger mb-6 flex items-center justify-center shadow-[0_0_30px_rgba(239,68,68,0.1)]">
                <HelpCircle size={48} />
            </div>
            <h2 className="text-2xl font-display font-semibold mb-2">Something went wrong</h2>
            <p className="text-text-secondary mb-8">{message}</p>
            <div className="flex gap-4">
                <button onClick={onBack} className="btn-ghost flex items-center gap-2">
                    <ArrowLeft className="w-4 h-4" /> Go Back
                </button>
                <button onClick={onRetry} className="btn-primary">
                    Try Again
                </button>
            </div>
        </div>
    )
}

export default function FoodCourt() {
    const { id } = useParams()
    const navigate = useNavigate()

    // API Hooks
    const { data: foodCourt, isLoading: isCourtLoading, isError: isCourtError, refetch: refetchCourt } = useFoodCourt(id)
    const { data: shops, isLoading: isShopsLoading, isError: isShopsError, refetch: refetchShops } = useShops(id)

    const isLoading = isCourtLoading || isShopsLoading
    const isError = isCourtError || isShopsError

    // Local Filter/Sort State
    const [searchQuery, setSearchQuery] = useState('')
    const [openNowOnly, setOpenNowOnly] = useState(false)
    const [sortBy, setSortBy] = useState('rating') // "rating", "time", "name"

    // Parallax Scroll Value
    const [scrollY, setScrollY] = useState(0)

    useEffect(() => {
        const handleScroll = () => requestAnimationFrame(() => setScrollY(window.scrollY))
        window.addEventListener('scroll', handleScroll, { passive: true })
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    // Derived computed state for shops
    const filteredShops = useMemo(() => {
        if (!shops?.length) return []
        let result = [...shops]

        // 1. Search Filter
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase()
            result = result.filter(s =>
                (s.name?.toLowerCase().includes(q)) ||
                (s.cuisine?.toLowerCase().includes(q))
            )
        }

        // 2. Open Now Filter
        if (openNowOnly) {
            // By default assume open unless strictly false 
            result = result.filter(s => s.is_open !== false)
        }

        // 3. Sort applied
        result.sort((a, b) => {
            if (sortBy === 'rating') {
                return (b.rating || 0) - (a.rating || 0)
            }
            if (sortBy === 'name') {
                return (a.name || '').localeCompare(b.name || '')
            }
            if (sortBy === 'time') {
                const timeA = parseInt(a.delivery_time) || 30
                const timeB = parseInt(b.delivery_time) || 30
                return timeA - timeB
            }
            return 0
        })

        return result
    }, [shops, searchQuery, openNowOnly, sortBy])

    // Handlers
    const handleRetry = () => {
        if (isCourtError) refetchCourt()
        if (isShopsError) refetchShops()
    }

    // Early returns
    if (isLoading) return <FoodCourtSkeleton />
    if (isError) return <ErrorState message="We couldn't load the food court details." onRetry={handleRetry} onBack={() => navigate('/food-courts')} />
    if (!foodCourt) return <ErrorState message="Food court not found." onRetry={handleRetry} onBack={() => navigate('/food-courts')} />

    return (
        <div className="min-h-screen bg-bg-base overflow-x-hidden relative">

            {/* ─── Parallax Hero Header ────────────────────────────────────────────── */}
            <section className="relative h-[45vh] min-h-[400px] overflow-hidden">
                {/* Nav Breadcrumbs & Back (absoluted on top of hero so it's always visible at the very top) */}
                <div className="absolute top-0 left-0 right-0 z-30 pt-24 px-4 md:px-6 max-w-[1200px] mx-auto">
                    <div className="flex items-center gap-2 text-sm text-white/70 font-medium">
                        <Link to="/" className="hover:text-white transition-colors flex items-center gap-1">
                            <ArrowLeft className="w-4 h-4" /> Home
                        </Link>
                        <ChevronRight className="w-4 h-4 opacity-50" />
                        <span className="text-white drop-shadow-md">{foodCourt.name}</span>
                    </div>
                </div>

                {/* Parallax Image Layer */}
                <div
                    className="absolute inset-0 z-0 origin-bottom"
                    style={{ transform: `translateY(${scrollY * 0.4}px) scale(${1 + scrollY * 0.0005})` }}
                >
                    {foodCourt.image || foodCourt.image_url ? (
                        <img
                            src={getFullImageUrl(foodCourt.image || foodCourt.image_url)}
                            alt={foodCourt.name}
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <div className="w-full h-full bg-bg-elevated flex items-center justify-center">
                            <Store className="w-24 h-24 text-text-muted opacity-30" />
                        </div>
                    )}
                </div>

                {/* Gradient Overlays */}
                <div className="absolute inset-0 z-10 bg-gradient-to-b from-black/40 via-transparent to-bg-base/90" />
                <div className="absolute inset-0 z-10 bg-gradient-to-t from-bg-base via-bg-base/80 to-transparent" />

                {/* Hero Content */}
                <div className="absolute bottom-0 left-0 right-0 z-20 pb-8 md:pb-12 px-4 md:px-6 max-w-[1200px] mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-col gap-3"
                    >
                        {foodCourt.is_active && (
                            <span className="inline-flex bg-success-bg/80 backdrop-blur-md border border-success/30 px-3 py-1 rounded-full text-xs font-bold text-success-light items-center gap-2 self-start mb-2">
                                <span className="online-dot" /> Actively Accepting Orders
                            </span>
                        )}

                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold text-white leading-tight drop-shadow-lg">
                            {foodCourt.name}
                        </h1>

                        <div className="flex flex-wrap items-center gap-4 text-white/80 text-sm md:text-base mb-2">
                            <span className="flex items-center gap-1.5 bg-black/30 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-white/10">
                                <MapPin className="w-4 h-4 text-primary" /> {foodCourt.location || 'Campus Center'}
                            </span>
                            <span className="flex items-center gap-1.5 bg-black/30 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-white/10">
                                <Store className="w-4 h-4 text-primary" /> {foodCourt.shops_count || shops?.length || 0} Vendors
                            </span>
                            <span className="flex items-center gap-1.5 bg-warning/20 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-warning/30 text-warning-light font-bold">
                                <Star className="w-4 h-4 fill-warning-light" /> {foodCourt.rating || '4.5'}
                            </span>
                        </div>

                        <p className="max-w-2xl text-white/70">
                            {foodCourt.description || `Explore a wide variety of cuisines and vendors at ${foodCourt.name}.`}
                        </p>
                    </motion.div>
                </div>
            </section>

            {/* ─── Sticky Filter Bar ─────────────────────────────────────────────────── */}
            <div className="sticky top-[73px] z-40 px-4 py-4 backdrop-blur-xl bg-bg-base/80 border-b border-border shadow-sm transition-all">
                <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row gap-4 items-center justify-between">

                    {/* Search Input */}
                    <div className="relative w-full sm:w-[300px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                        <input
                            type="text"
                            placeholder="Search shops or cuisines..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="input-field pl-10 pr-4 py-2 w-full bg-bg-surface border-border !rounded-xl text-sm"
                        />
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery('')}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-white transition"
                            >
                                <X className="w-3 h-3" />
                            </button>
                        )}
                    </div>

                    {/* Filters & Sorting */}
                    <div className="flex items-center gap-3 w-full sm:w-auto overflow-x-auto scroll-hidden pb-1 sm:pb-0">
                        {/* Open Now Toggle */}
                        <button
                            onClick={() => setOpenNowOnly(!openNowOnly)}
                            className={`whitespace-nowrap flex items-center gap-2 px-4 py-2 rounded-xl border text-sm transition-all select-none ${openNowOnly
                                ? 'bg-primary/10 border-primary text-primary font-bold'
                                : 'bg-bg-surface border-border text-text-secondary hover:text-white hover:border-border-hover'
                                }`}
                        >
                            <span className={`w-2 h-2 rounded-full ${openNowOnly ? 'bg-primary shadow-[0_0_8px_#6366F1]' : 'bg-text-muted'}`} />
                            Open Now
                        </button>

                        {/* Sort Dropdown / Segment */}
                        <div className="flex items-center bg-bg-surface border border-border rounded-xl p-1 shrink-0">
                            {['rating', 'time', 'name'].map((opt) => (
                                <button
                                    key={opt}
                                    onClick={() => setSortBy(opt)}
                                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all capitalize select-none ${sortBy === opt
                                        ? 'bg-bg-elevated text-white shadow-sm'
                                        : 'text-text-secondary hover:text-white'
                                        }`}
                                >
                                    {opt}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* ─── Shops Grid ────────────────────────────────────────────────────────── */}
            <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-8 md:py-12 relative z-10 min-h-[50vh]">
                <AnimatePresence mode="popLayout">
                    {filteredShops.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex flex-col items-center justify-center p-12 text-center"
                        >
                            <div className="w-24 h-24 bg-bg-surface rounded-full flex items-center justify-center border border-border mb-6">
                                <Store className="w-10 h-10 text-text-muted" />
                            </div>
                            <h3 className="text-xl font-display font-semibold mb-2">No Shops Found</h3>
                            <p className="text-text-secondary max-w-sm">
                                Try adjusting your search or filters. You might be looking for something that is currently closed.
                            </p>
                            {(searchQuery || openNowOnly) && (
                                <button
                                    onClick={() => {
                                        setSearchQuery('')
                                        setOpenNowOnly(false)
                                    }}
                                    className="mt-6 btn-ghost py-2"
                                >
                                    Clear all filters
                                </button>
                            )}
                        </motion.div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredShops.map((shop) => (
                                <motion.div
                                    key={shop.id}
                                    layout
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    transition={{ duration: 0.2 }}
                                >
                                    <ShopCard shop={shop} foodCourtId={id} />
                                </motion.div>
                            ))}
                        </div>
                    )}
                </AnimatePresence>
            </div>

        </div>
    )
}

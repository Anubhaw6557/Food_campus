import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Heart, Store, MapPin, ChevronRight, Star } from 'lucide-react'
import { useFavourites, useToggleFavourite } from '../../hooks/useFavourites'
import { getFullImageUrl } from '../../utils/image'

function Skeleton() {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="glass-card h-[280px] skeleton border border-border rounded-2xl" />
            ))}
        </div>
    )
}

export default function Favourites() {
    const { data: favourites, isLoading, isError, refetch } = useFavourites()
    const toggleFav = useToggleFavourite()

    // Safely default to array
    const favs = favourites || []

    return (
        <div className="min-h-screen bg-bg-base pb-28 md:pb-12">
            {/* Hero Header */}
            <div className="relative bg-gradient-to-br from-bg-surface via-bg-elevated to-rose-500/10 border-b border-border py-12 px-4 md:px-6 overflow-hidden">
                <div className="absolute inset-0 opacity-10 pointer-events-none"
                    style={{ backgroundImage: 'radial-gradient(circle at 80% 0%, #f43f5e 0%, transparent 50%)' }} />

                <div className="max-w-[1200px] mx-auto relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 text-rose-400 text-xs font-bold uppercase tracking-wider mb-4 border border-rose-500/20">
                            <Heart className="w-3 h-3 fill-rose-500" />
                            Your Saved Places
                        </div>
                        <h1 className="text-3xl md:text-4xl font-display font-bold text-text-primary mb-2">
                            Favourites
                        </h1>
                        <p className="text-text-secondary">
                            Quick access to your most loved shops and food courts.
                        </p>
                    </motion.div>

                    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                        <Heart className="w-20 h-20 text-text-muted/10" />
                    </motion.div>
                </div>
            </div>

            <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-10">
                {isLoading ? (
                    <Skeleton />
                ) : isError ? (
                    <div className="text-center py-20">
                        <p className="text-text-secondary mb-4">Failed to load favourites.</p>
                        <button onClick={refetch} className="btn-primary">Try Again</button>
                    </div>
                ) : favs.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                        className="text-center py-20 px-4 glass-card border border-border rounded-3xl mt-4"
                    >
                        <div className="w-20 h-20 rounded-full bg-bg-elevated flex items-center justify-center mx-auto mb-6 shadow-inner border border-white/5">
                            <Heart className="w-10 h-10 text-text-muted/30" />
                        </div>
                        <h3 className="text-2xl font-display font-bold mb-3 text-text-primary">
                            No favourites yet
                        </h3>
                        <p className="text-text-secondary max-w-sm mx-auto mb-8">
                            Hit the heart icon on your favorite shops or food courts so you can instantly find them here later!
                        </p>
                        <div className="flex items-center justify-center gap-4">
                            <Link to="/food-courts" className="btn-primary">Browse Campus</Link>
                        </div>
                    </motion.div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <AnimatePresence>
                            {favs.map((fav, i) => {
                                const item = fav.shop_details || fav.food_court_details
                                if (!item) return null

                                const isShop = !!fav.shop_details
                                const linkTo = isShop ? `/food-courts/${item.food_court}/shops/${item.id}` : `/food-courts/${item.id}`
                                const label = isShop ? 'Shop' : 'Food Court'

                                return (
                                    <motion.div
                                        key={fav.id}
                                        layout
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
                                        transition={{ delay: i * 0.05 }}
                                        className="relative group"
                                    >
                                        <Link to={linkTo} className="block h-full">
                                            <div className="relative overflow-hidden rounded-2xl border border-border bg-bg-card shadow-card hover:shadow-card-hover hover:border-primary/30 transition-all duration-300 h-full flex flex-col">

                                                {/* ── Thumbnail Image ── */}
                                                <div className="relative h-48 overflow-hidden bg-bg-elevated shrink-0">
                                                    <img
                                                        src={item.image || item.image_url
                                                            ? getFullImageUrl(item.image || item.image_url)
                                                            : `/images/${isShop ? 'shops/shop' : 'foodcourts/court'}${(item.id % 3) || 3}.png`}
                                                        alt={item.name}
                                                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                                    />
                                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                                                    {/* Top left badge */}
                                                    <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white/90 text-[10px] font-bold uppercase tracking-wider border border-white/10">
                                                        {isShop ? <Store className="w-3 h-3 text-primary-light" /> : <MapPin className="w-3 h-3 text-primary-light" />}
                                                        {label}
                                                    </span>

                                                    {/* Quick Remove Button */}
                                                    <button
                                                        onClick={(e) => {
                                                            e.preventDefault()
                                                            toggleFav.mutate({
                                                                shopId: isShop ? item.id : null,
                                                                foodCourtId: !isShop ? item.id : null
                                                            })
                                                        }}
                                                        className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/10 hover:bg-rose-500/20 backdrop-blur-md flex items-center justify-center border border-white/20 transition-colors"
                                                    >
                                                        <Heart className="w-4 h-4 text-rose-500 fill-rose-500 shadow-sm" />
                                                    </button>
                                                </div>

                                                {/* ── Card Info ── */}
                                                <div className="p-4 flex-1 flex flex-col justify-between">
                                                    <div className="mb-3">
                                                        <div className="flex items-start justify-between gap-2 mb-1">
                                                            <h2 className="text-lg font-display font-bold text-text-primary group-hover:text-primary transition-colors duration-200 line-clamp-1">
                                                                {item.name}
                                                            </h2>
                                                        </div>
                                                        <p className="text-sm text-text-secondary line-clamp-2 leading-relaxed">
                                                            {item.description || (isShop ? 'Authentic campus food' : 'Multiple shops available')}
                                                        </p>
                                                    </div>

                                                    <div className="flex items-center justify-between mt-auto">
                                                        <span className="inline-flex items-center gap-1 text-xs font-bold text-yellow-500">
                                                            <Star className="w-3.5 h-3.5 fill-yellow-500" />
                                                            {item.rating || '4.5'}
                                                        </span>
                                                        <div className="flex items-center gap-1 text-primary text-sm font-semibold group-hover:translate-x-1 transition-transform">
                                                            Visit <ChevronRight className="w-4 h-4" />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </Link>
                                    </motion.div>
                                )
                            })}
                        </AnimatePresence>
                    </div>
                )}
            </div>
        </div>
    )
}

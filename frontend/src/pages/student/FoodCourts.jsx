import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, MapPin, Store, Star, ChevronRight, X } from 'lucide-react'
import { useFoodCourts } from '../../hooks/useFoodCourts'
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

export default function FoodCourts() {
  const { data: courts, isLoading, isError, refetch } = useFoodCourts()
  const [search, setSearch] = useState('')

  const filtered = (courts || []).filter(c =>
    c.name?.toLowerCase().includes(search.toLowerCase()) ||
    c.location?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-bg-base pb-20">
      {/* Hero */}
      <div className="relative bg-gradient-to-br from-bg-surface via-bg-elevated to-primary/10 border-b border-border py-16 px-4 md:px-6 text-center overflow-hidden">
        <div className="absolute inset-0 opacity-10 pointer-events-none"
          style={{ backgroundImage: 'radial-gradient(circle at 30% 50%, #6366F1 0%, transparent 60%), radial-gradient(circle at 70% 50%, #6366F1 0%, transparent 60%)' }} />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/20 text-primary-light text-xs font-bold uppercase tracking-wider mb-4 border border-primary/30">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            Browse All Locations
          </div>
          <h1 className="text-4xl md:text-5xl font-display font-bold text-text-primary mb-3">
            Food Courts
          </h1>
          <p className="text-text-secondary text-lg max-w-xl mx-auto mb-8">
            Discover food courts across campus. Pick your favourite spot and order fresh.
          </p>

          {/* Search Bar */}
          <div className="relative max-w-lg mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
            <input
              type="text"
              placeholder="Search by name or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-bg-surface border border-border rounded-2xl pl-12 pr-10 py-4 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary/60 focus:ring-1 focus:ring-primary/40 transition-all shadow-glass"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary transition-colors">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </motion.div>
      </div>

      <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-10">
        {isLoading ? (
          <Skeleton />
        ) : isError ? (
          <div className="text-center py-20">
            <p className="text-text-secondary mb-4">Failed to load food courts.</p>
            <button onClick={refetch} className="btn-primary">Try Again</button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 glass-card border border-border rounded-2xl">
            <Store className="w-16 h-16 text-text-muted mx-auto mb-4 opacity-40" />
            <h3 className="text-xl font-display font-semibold mb-2">
              {search ? 'No results found' : 'No food courts available'}
            </h3>
            <p className="text-text-secondary">{search ? `Nothing matched "${search}"` : 'Check back soon!'}</p>
            {search && <button onClick={() => setSearch('')} className="btn-ghost mt-4">Clear Search</button>}
          </div>
        ) : (
          <>
            <p className="text-sm text-text-secondary mb-6 font-medium">
              {filtered.length} {filtered.length === 1 ? 'food court' : 'food courts'} found
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((court, i) => (
                <motion.div
                  key={court.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link to={`/food-courts/${court.id}`} className="block h-full">
                    <motion.div
                      whileHover={{ y: -6 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                      className="relative overflow-hidden rounded-2xl border border-border bg-bg-card group shadow-card hover:shadow-card-hover hover:border-primary/30 transition-all duration-300 h-full"
                    >
                      {/* ── Thumbnail Image ── */}
                      <div className="relative h-52 overflow-hidden bg-bg-elevated">
                        <img
                          src={court.image || court.image_url
                            ? getFullImageUrl(court.image || court.image_url)
                            : `/images/foodcourts/court${(court.id % 3) || 3}.png`}
                          alt={court.name}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                          onError={(e) => {
                            e.target.src = `/images/foodcourts/court${(court.id % 3) || 3}.png`
                          }}
                        />
                        {/* Subtle bottom gradient — only enough to make badges readable */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

                        {/* Open / Closed badge */}
                        {court.is_active !== false ? (
                          <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success/90 backdrop-blur-sm text-white text-[10px] font-bold uppercase tracking-widest shadow-sm">
                            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                            Open
                          </span>
                        ) : (
                          <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-danger/80 backdrop-blur-sm text-white text-[10px] font-bold uppercase tracking-widest">
                            Closed
                          </span>
                        )}

                        {/* Rating pill */}
                        <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 bg-black/50 backdrop-blur-md text-yellow-300 text-xs font-bold px-2.5 py-1 rounded-full border border-white/10">
                          <Star className="w-3 h-3 fill-yellow-300" />
                          {court.rating || '4.5'}
                        </span>
                      </div>

                      {/* ── Card Info ── */}
                      <div className="p-4">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <h2 className="text-base font-display font-bold text-text-primary group-hover:text-primary transition-colors duration-200 line-clamp-1 leading-tight">
                            {court.name}
                          </h2>
                          <ChevronRight className="w-4 h-4 text-text-muted group-hover:text-primary transition-colors shrink-0 mt-0.5" />
                        </div>

                        <div className="flex items-center gap-3 text-xs text-text-secondary">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                            <span className="line-clamp-1">{court.location || 'Campus Area'}</span>
                          </span>
                          <span className="w-px h-3 bg-border shrink-0" />
                          <span className="flex items-center gap-1 shrink-0">
                            <Store className="w-3.5 h-3.5 shrink-0" />
                            {court.shops_count ?? '?'} vendors
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  </Link>

                </motion.div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

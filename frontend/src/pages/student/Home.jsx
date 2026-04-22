import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowRight, Search, MapPin, Star, ChevronRight,
  Clock, Store, Coffee, Pizza, Navigation, ShieldCheck,
  Smartphone, Utensils, Zap, TrendingUp, X
} from 'lucide-react'
import { toast } from 'sonner'
import { useFoodCourts } from '../../hooks/useFoodCourts'
import { usePopularItems } from '../../hooks/useMenu'
import useCartStore from '../../stores/useCartStore'
import { getFullImageUrl } from '../../utils/image'

// ─── Animation Variants ───────────────────────────────────────────────────────
const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] },
})

// ─── Floating Icons ───────────────────────────────────────────────────────────
function FloatingFoodIcons() {
  const items = [
    { Icon: Pizza, left: '8%', top: '22%', delay: 0, size: 52 },
    { Icon: Coffee, left: '88%', top: '18%', delay: 0.6, size: 44 },
    { Icon: Utensils, left: '80%', top: '70%', delay: 1.1, size: 40 },
    { Icon: Navigation, left: '12%', top: '68%', delay: 1.6, size: 36 },
  ]
  return (
    <>
      {items.map((it, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0 }}
          animate={{ y: [-12, 12, -12], rotate: [-8, 8, -8], opacity: [0.35, 0.55, 0.35] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: it.delay }}
          className="absolute hidden md:block pointer-events-none"
          style={{ left: it.left, top: it.top }}
        >
          <div className="p-3 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm shadow-glow-sm">
            <it.Icon size={it.size} className="text-primary/60" strokeWidth={1.2} />
          </div>
        </motion.div>
      ))}
    </>
  )
}

// ─── Section Header ───────────────────────────────────────────────────────────
function SectionHeader({ eyebrow, title, cta }) {
  return (
    <div className="flex items-end justify-between mb-10">
      <div>
        {eyebrow && (
          <motion.span
            initial={{ opacity: 0, x: -12 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-2 mb-3"
          >
            <span className="w-5 h-px bg-primary/70" />
            <span className="text-primary text-[11px] font-black uppercase tracking-[0.2em]">{eyebrow}</span>
          </motion.span>
        )}
        <motion.h2
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45, delay: 0.05 }}
          className="text-2xl md:text-3xl font-display font-black text-text-primary"
        >
          {title}
        </motion.h2>
      </div>
      {cta && (
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          {cta}
        </motion.div>
      )}
    </div>
  )
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────
function GridSkeleton({ count = 3, cols = 3 }) {
  return (
    <div className={`grid grid-cols-2 ${cols === 3 ? 'md:grid-cols-3' : 'md:grid-cols-4'} gap-4 md:gap-6`}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-2xl border border-border overflow-hidden">
          <div className="h-40 w-full skeleton" />
          <div className="p-4 space-y-2.5">
            <div className="h-4 w-3/4 skeleton rounded" />
            <div className="h-3 w-1/2 skeleton rounded" />
          </div>
        </div>
      ))}
    </div>
  )
}

// ─── Promo Card ───────────────────────────────────────────────────────────────
function PromoCard({ promo }) {
  return (
    <motion.div
      whileHover={{ y: -6, scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      className={`relative overflow-hidden rounded-2xl p-7 shrink-0 w-[300px] sm:w-[360px] shadow-card ${promo.bgClass} group cursor-pointer`}
    >
      {/* Decorative elements */}
      <div className="absolute -top-12 -right-12 w-48 h-48 bg-white/10 rounded-full blur-3xl group-hover:bg-white/15 transition-colors duration-500" />
      <div className="absolute -bottom-8 -left-8 w-40 h-40 bg-black/20 rounded-full blur-2xl" />

      <div className="relative z-10">
        <span className="bg-black/25 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest text-white/90 inline-block mb-4">
          {promo.shop}
        </span>
        <h3 className="text-3xl font-display font-black text-white leading-tight mb-2">{promo.title}</h3>
        <p className="text-white/75 text-sm leading-relaxed mb-6">{promo.desc}</p>
      </div>

      <div className="relative z-10 flex items-center justify-between">
        <div className="bg-black/30 backdrop-blur-md border border-dashed border-white/30 px-4 py-2.5 rounded-xl">
          <span className="font-mono font-bold tracking-widest text-white text-sm">{promo.code}</span>
        </div>
        <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center group-hover:bg-white/30 transition-colors">
          <ArrowRight className="w-4 h-4 text-white" />
        </div>
      </div>
    </motion.div>
  )
}

// ─── Food Court Card ──────────────────────────────────────────────────────────
function CourtCard({ court }) {
  const fallback = `/images/foodcourts/court${(court.id % 3) || 3}.png`
  return (
    <Link to={`/food-courts/${court.id}`} className="block h-full">
      <motion.div
        whileHover={{ y: -6 }}
        transition={{ type: 'spring', stiffness: 300, damping: 26 }}
        className="relative overflow-hidden rounded-2xl border border-border bg-bg-card group shadow-card hover:shadow-card-hover hover:border-primary/30 transition-all duration-300 h-full"
      >
        <div className="relative h-52 overflow-hidden">
          <img
            src={court.image || court.image_url ? getFullImageUrl(court.image || court.image_url) : fallback}
            alt={court.name}
            onError={(e) => { e.target.src = fallback }}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />

          {court.is_active !== false ? (
            <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success/90 text-white text-[10px] font-bold uppercase tracking-widest backdrop-blur-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" /> Open
            </span>
          ) : (
            <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-danger/80 text-white text-[10px] font-bold uppercase tracking-widest backdrop-blur-sm">
              Closed
            </span>
          )}

          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 bg-black/50 backdrop-blur-md text-yellow-300 text-xs font-bold px-2.5 py-1 rounded-full border border-white/10">
            <Star className="w-3 h-3 fill-yellow-300" /> {court.rating || '4.5'}
          </span>
        </div>

        <div className="p-4">
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3 className="text-base font-display font-bold text-text-primary group-hover:text-primary transition-colors duration-200 line-clamp-1 leading-tight">
              {court.name}
            </h3>
            <ChevronRight className="w-4 h-4 text-text-muted group-hover:text-primary transition-colors shrink-0 mt-0.5" />
          </div>
          <div className="flex items-center gap-3 text-xs text-text-secondary">
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
              <span className="line-clamp-1">{court.location || 'Campus'}</span>
            </span>
            <span className="w-px h-3 bg-border shrink-0" />
            <span className="flex items-center gap-1 shrink-0">
              <Store className="w-3.5 h-3.5" />
              {court.shops_count ?? '?'} vendors
            </span>
          </div>
        </div>
      </motion.div>
    </Link>
  )
}

// ─── Menu Item Card ───────────────────────────────────────────────────────────
function MenuItemCard({ item, onClick }) {
  const fallback = `/images/shops/shop${(item.id % 3) || 3}.png`
  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
      onClick={() => onClick(item)}
      className="relative overflow-hidden rounded-2xl border border-border bg-bg-card group shadow-card hover:shadow-card-hover hover:border-primary/30 transition-all duration-300 cursor-pointer flex flex-col h-full"
    >
      {/* Veg badge */}
      <span className={`absolute top-3 left-3 z-10 px-2 py-0.5 rounded-full text-[10px] font-bold border ${item.is_veg ? 'bg-success/20 text-success border-success/30' : 'bg-danger/15 text-danger-light border-danger/25'}`}>
        {item.is_veg ? '● VEG' : '● NON-VEG'}
      </span>

      <div className="relative h-36 overflow-hidden">
        <img
          src={item.image_url || item.image ? getFullImageUrl(item.image_url || item.image) : fallback}
          alt={item.name}
          onError={(e) => { e.target.src = fallback }}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

        {item.is_bestseller && (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 bg-warning/90 text-black text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
            <Star className="w-2.5 h-2.5" /> Bestseller
          </span>
        )}
      </div>

      <div className="p-3.5 flex flex-col flex-grow">
        <div className="flex justify-between items-start gap-1 mb-1">
          <h3 className="font-display font-bold text-sm text-text-primary group-hover:text-primary transition-colors line-clamp-1 leading-tight">
            {item.name}
          </h3>
          <span className="inline-flex items-center gap-0.5 text-xs font-bold text-yellow-400 shrink-0">
            <Star className="w-3 h-3 fill-yellow-400" /> {item.rating || '4.5'}
          </span>
        </div>

        <p className="text-[11px] text-text-muted line-clamp-1 mb-3 flex items-center gap-1">
          <Store className="w-3 h-3 shrink-0" /> {item.shop_name || 'Campus Kitchen'}
        </p>

        <div className="mt-auto flex items-center justify-between pt-3 border-t border-border">
          <span className="font-display font-bold text-primary text-sm">₹{item.price}</span>
          <div className="w-8 h-8 rounded-xl bg-primary/10 group-hover:bg-primary flex items-center justify-center transition-colors duration-200">
            <ArrowRight className="w-3.5 h-3.5 text-primary group-hover:text-white transition-colors" />
          </div>
        </div>
      </div>
    </motion.div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function Home() {
  const { data: foodCourts, isLoading: courtsLoading, isError: courtsError, refetch: refetchCourts } = useFoodCourts()
  const { data: popularItems, isLoading: itemsLoading, isError: itemsError, refetch: refetchItems } = usePopularItems()
  const addItemToCart = useCartStore(s => s.addItem)
  const [selectedItem, setSelectedItem] = useState(null)

  const categories = [
    {
      name: 'Pizza', emoji: '🍕', count: '12 items',
      gradient: 'from-indigo-600/80 via-violet-600/60 to-violet-950/80',
      glow: 'group-hover:shadow-[0_8px_40px_rgba(234,88,12,0.45)]',
      ring: 'group-hover:ring-indigo-500/40',
      bg: 'bg-indigo-500/10',
    },
    {
      name: 'Burger', emoji: '🍔', count: '8 items',
      gradient: 'from-amber-600/80 via-yellow-700/60 to-amber-900/80',
      glow: 'group-hover:shadow-[0_8px_40px_rgba(217,119,6,0.45)]',
      ring: 'group-hover:ring-amber-500/40',
      bg: 'bg-amber-500/10',
    },
    {
      name: 'Chinese', emoji: '🥡', count: '10 items',
      gradient: 'from-red-700/80 via-rose-700/60 to-red-900/80',
      glow: 'group-hover:shadow-[0_8px_40px_rgba(185,28,28,0.45)]',
      ring: 'group-hover:ring-red-500/40',
      bg: 'bg-red-500/10',
    },
    {
      name: 'South Indian', emoji: '🍛', count: '15 items',
      gradient: 'from-yellow-600/80 via-indigo-600/60 to-amber-900/80',
      glow: 'group-hover:shadow-[0_8px_40px_rgba(202,138,4,0.45)]',
      ring: 'group-hover:ring-yellow-500/40',
      bg: 'bg-yellow-500/10',
    },
    {
      name: 'Beverages', emoji: '🧋', count: '20 items',
      gradient: 'from-cyan-700/80 via-sky-700/60 to-blue-900/80',
      glow: 'group-hover:shadow-[0_8px_40px_rgba(8,145,178,0.45)]',
      ring: 'group-hover:ring-cyan-500/40',
      bg: 'bg-cyan-500/10',
    },
    {
      name: 'Desserts', emoji: '🍰', count: '9 items',
      gradient: 'from-pink-600/80 via-fuchsia-700/60 to-pink-900/80',
      glow: 'group-hover:shadow-[0_8px_40px_rgba(219,39,119,0.45)]',
      ring: 'group-hover:ring-pink-500/40',
      bg: 'bg-pink-500/10',
    },
    {
      name: 'Healthy', emoji: '🥗', count: '11 items',
      gradient: 'from-emerald-600/80 via-green-700/60 to-emerald-900/80',
      glow: 'group-hover:shadow-[0_8px_40px_rgba(5,150,105,0.45)]',
      ring: 'group-hover:ring-emerald-500/40',
      bg: 'bg-emerald-500/10',
    },
  ]

  const promos = [
    { id: 1, shop: 'Student Center', title: '50% OFF', desc: 'Up to ₹100 on your first campus order.', code: 'CAMPUS50', bgClass: 'bg-gradient-to-br from-indigo-500 via-primary to-indigo-900' },
    { id: 2, shop: 'Engineering Block', title: 'Free Coffee', desc: 'Valid on orders above ₹250 minimum.', code: 'BREW250', bgClass: 'bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-800' },
    { id: 3, shop: 'Library Cafe', title: 'Flat 20% OFF', desc: 'Late night study snacks, sorted!', code: 'NIGHTOWL', bgClass: 'bg-gradient-to-br from-pink-500 via-rose-500 to-fuchsia-800' },
  ]

  const steps = [
    { icon: Smartphone, color: 'text-primary bg-primary/12 border-primary/20', step: '01', title: 'Choose Food', desc: 'Browse all food courts, explore menus, and pick your favourites.' },
    { icon: ShieldCheck, color: 'text-success bg-success/12 border-success/20', step: '02', title: 'Pay Securely', desc: 'Fast checkout with UPI, Cards, or your campus wallet.' },
    { icon: Zap, color: 'text-yellow-400 bg-yellow-400/12 border-yellow-400/20', step: '03', title: 'Track Live', desc: 'Watch your agent bring food right to your doorstep — live!' },
  ]

  const handleAddToCart = (item) => {
    const res = addItemToCart({
      menuItemId: item.id,
      name: item.name,
      price: item.price,
      shopId: item.shop || item.shop_id || 1,
      shopName: item.shop_name || 'Campus Kitchen',
      image: getFullImageUrl(item.image_url || item.image),
    })
    if (res?.requiresClear) toast.error('Clear your cart from another shop first.')
    else toast.success(`${item.name} added to cart!`)
  }

  return (
    <div className="min-h-screen bg-bg-base overflow-x-hidden">

      {/* ── HERO ──────────────────────────────────────────────────────────────── */}
      <section className="relative pt-16 pb-14 md:pt-36 md:pb-28 px-4 overflow-hidden">
        {/* Layered background glows */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[600px] bg-primary/12 rounded-full blur-[120px]" />
          <div className="absolute top-0 right-0 w-[500px] h-[400px] bg-indigo-400/8 rounded-full blur-[100px]" />
          <div className="absolute bottom-0 left-0 w-[400px] h-[300px] bg-primary/8 rounded-full blur-[80px]" />
        </div>

        <FloatingFoodIcons />

        <div className="max-w-[900px] mx-auto relative z-10 text-center flex flex-col items-center">
          {/* Live pill */}
          <motion.div {...fadeUp(0)} className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/25 bg-primary/8 text-primary text-sm font-semibold mb-8 shadow-glow-sm backdrop-blur-sm">
            <span className="w-2 h-2 rounded-full bg-success animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.9)]" />
            Lightning Fast · On Campus · Live Tracking
          </motion.div>

          {/* Headline */}
          <motion.h1
            {...fadeUp(0.1)}
            className="text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-display font-black text-text-primary leading-[1.05] tracking-tight mb-5"
          >
            Craving&nbsp;something?<br />
            Order from your{' '}
            <span className="relative inline-block">
              <span className="text-gradient-orange">favorite spots</span>
              <motion.span
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 0.8, duration: 0.5, ease: 'easeOut' }}
                className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-primary to-indigo-400 rounded-full origin-left"
              />
            </span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p {...fadeUp(0.2)} className="text-text-secondary text-lg md:text-xl max-w-xl leading-relaxed mb-10">
            Skip the queues. Order ahead from RD or Boudi, track your delivery live, and get food right to your IIT Dhanbad hostel.
          </motion.p>

          {/* CTA */}
          <motion.div {...fadeUp(0.3)} className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <Link
              to="/food-courts"
              className="btn-primary py-4 px-10 text-base rounded-2xl shadow-glow group"
            >
              Explore Food Courts
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              to="/orders"
              className="btn-ghost py-4 px-8 text-base rounded-2xl"
            >
              Track My Orders
            </Link>
          </motion.div>

          {/* Hero stats strip */}
          <motion.div {...fadeUp(0.4)} className="mt-8 md:mt-14 flex flex-wrap items-center justify-center gap-6 md:gap-8 text-sm text-text-muted">
            {[['500+', 'Menu Items'], ['10+', 'Food Courts'], ['< 30 min', 'Avg Delivery'], ['4.8 ★', 'App Rating']].map(([val, lbl]) => (
              <div key={lbl} className="flex flex-col items-center gap-0.5">
                <span className="text-2xl font-display font-black text-text-primary">{val}</span>
                <span className="text-xs">{lbl}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── MAIN CONTENT ──────────────────────────────────────────────────────── */}
      <div className="max-w-[1200px] mx-auto px-4 md:px-6 space-y-12 md:space-y-20 pb-16 md:pb-24 relative z-10">

        {/* ── MOOD CATEGORIES ─────────────────────────────────────────────────── */}
        <section>
          <SectionHeader eyebrow="Browse by craving" title="What's your mood?" />
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-3 md:gap-4">
            {categories.map((cat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -5, scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                className={`group relative flex flex-col items-center gap-2.5 p-4 rounded-2xl cursor-pointer overflow-hidden border border-white/5 bg-bg-card transition-all duration-300 shadow-card ${cat.glow} ${cat.ring} ring-1 ring-transparent`}
              >
                {/* Gradient shimmer bg */}
                <div className={`absolute inset-0 bg-gradient-to-b ${cat.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-400`} />

                {/* Subtle colour tint always on */}
                <div className={`absolute inset-0 ${cat.bg} opacity-60`} />

                {/* Decorative glow orb */}
                <div className="absolute -top-4 -right-4 w-16 h-16 rounded-full blur-2xl opacity-0 group-hover:opacity-60 transition-opacity duration-300 bg-white/20" />

                <div className="relative z-10 flex flex-col items-center gap-2">
                  <span className="text-3xl md:text-4xl leading-none drop-shadow-lg select-none group-hover:scale-110 transition-transform duration-300">
                    {cat.emoji}
                  </span>
                  <span className="text-[11px] md:text-xs font-bold text-text-primary group-hover:text-white transition-colors whitespace-nowrap text-center leading-tight">
                    {cat.name}
                  </span>
                  <span className="text-[9px] md:text-[10px] text-text-muted group-hover:text-white/70 transition-colors whitespace-nowrap">
                    {cat.count}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ── FEATURED PROMOS ─────────────────────────────────────────────────── */}
        <section>
          <SectionHeader
            eyebrow="Limited time deals"
            title={<span>Featured Promos <span className="text-xl">🔥</span></span>}
          />
          <div className="flex gap-5 overflow-x-auto scroll-hidden py-2 -mx-4 px-4 md:mx-0 md:px-0">
            {promos.map(p => <PromoCard key={p.id} promo={p} />)}
          </div>
        </section>

        {/* ── POPULAR FOOD COURTS ──────────────────────────────────────────────── */}
        <section>
          <SectionHeader
            eyebrow="Campus favourites"
            title="Popular Food Courts"
            cta={
              <Link to="/food-courts" className="text-sm font-semibold text-primary hover:text-primary-light flex items-center gap-1 transition-colors">
                View All <ChevronRight className="w-4 h-4" />
              </Link>
            }
          />
          {courtsLoading ? <GridSkeleton count={3} cols={3} />
            : courtsError ? <p className="text-text-secondary text-sm">Failed to load. <button onClick={refetchCourts} className="text-primary underline">Retry</button></p>
              : !foodCourts?.length ? <p className="text-text-secondary text-sm">No food courts yet.</p>
                : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                    {foodCourts.slice(0, 3).map((court) => (
                      <CourtCard key={court.id} court={court} />
                    ))}
                  </div>
                )}
        </section>

        {/* ── TOP RATED BITES ──────────────────────────────────────────────────── */}
        <section>
          <SectionHeader
            eyebrow="Most loved items"
            title={<span className="flex items-center gap-2">Top Rated Bites <TrendingUp className="w-6 h-6 text-primary" /></span>}
          />
          {itemsLoading ? <GridSkeleton count={8} cols={4} />
            : itemsError ? <p className="text-text-secondary text-sm">Failed to load. <button onClick={refetchItems} className="text-primary underline">Retry</button></p>
              : !popularItems?.length ? <p className="text-text-secondary text-sm">No popular items yet.</p>
                : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
                    {popularItems.slice(0, 8).map((item) => (
                      <MenuItemCard key={item.id} item={item} onClick={setSelectedItem} />
                    ))}
                  </div>
                )}
        </section>

        {/* ── HOW IT WORKS ─────────────────────────────────────────────────────── */}
        <section className="relative">
          {/* Background */}
          <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-bg-elevated via-bg-surface to-bg-elevated border border-border overflow-hidden">
            <div className="absolute top-0 right-0 w-72 h-72 bg-primary/8 rounded-full blur-[90px]" />
            <div className="absolute bottom-0 left-0 w-72 h-72 bg-blue-600/5 rounded-full blur-[90px]" />
          </div>

          <div className="relative z-10 p-8 md:p-14">
            <div className="text-center mb-14">
              <span className="text-primary text-xs font-bold uppercase tracking-widest mb-3 block">Simple Process</span>
              <h2 className="text-3xl md:text-4xl font-display font-bold text-text-primary mb-3">How Food Campus Works</h2>
              <p className="text-text-secondary">Your favourite food, delivered in 3 steps</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8 relative">
              {/* Connector line (desktop) */}
              <div className="hidden md:block absolute top-10 left-[22%] right-[22%] h-px border-t border-dashed border-border" />

              {steps.map(({ icon: Icon, color, step, title, desc }, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1, duration: 0.5, ease: 'easeOut' }}
                  className="flex flex-col items-center text-center relative"
                >
                  <div className={`w-20 h-20 rounded-2xl border ${color} flex items-center justify-center mb-6 relative z-10 shadow-lg`}>
                    <Icon size={30} />
                    <span className="absolute -top-3 -right-3 w-7 h-7 rounded-full bg-primary text-white text-xs font-black flex items-center justify-center shadow-glow-sm">
                      {i + 1}
                    </span>
                  </div>
                  <h3 className="text-xl font-display font-bold text-text-primary mb-2">{title}</h3>
                  <p className="text-text-secondary text-sm leading-relaxed max-w-[200px]">{desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

      </div>

      {/* ── QUICK ADD MODAL (from top bites) ─────────────────────────────────── */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-end sm:items-center justify-center p-4 sm:p-6"
            onClick={() => setSelectedItem(null)}
          >
            <motion.div
              initial={{ y: '100%', scale: 0.97 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: '100%', scale: 0.97 }}
              transition={{ type: 'spring', damping: 26, stiffness: 220 }}
              onClick={e => e.stopPropagation()}
              className="bg-bg-card w-full max-w-md rounded-t-3xl sm:rounded-3xl border border-border shadow-card overflow-hidden"
            >
              <div className="h-52 bg-bg-surface relative">
                <img
                  src={selectedItem.image_url || selectedItem.image
                    ? getFullImageUrl(selectedItem.image_url || selectedItem.image)
                    : `/images/shops/shop${(selectedItem.id % 3) || 3}.png`}
                  alt={selectedItem.name}
                  className="w-full h-full object-cover"
                  onError={(e) => { e.target.src = `/images/shops/shop${(selectedItem.id % 3) || 3}.png` }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-bg-card to-transparent" />
                <button
                  onClick={() => setSelectedItem(null)}
                  className="absolute top-4 right-4 w-9 h-9 bg-black/50 backdrop-blur-md rounded-full flex items-center justify-center text-white/80 hover:text-white hover:bg-black/70 transition border border-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6">
                <div className="flex justify-between items-start mb-1">
                  <h3 className="text-2xl font-display font-bold text-text-primary">{selectedItem.name}</h3>
                  <span className="text-xl font-bold text-primary shrink-0">₹{selectedItem.price}</span>
                </div>
                <p className="text-sm text-text-secondary mb-6 flex items-center gap-1.5">
                  <Store className="w-3.5 h-3.5" /> {selectedItem.shop_name || 'Campus Kitchen'}
                </p>

                <div className="flex gap-3">
                  <button onClick={() => setSelectedItem(null)} className="btn-ghost flex-1 rounded-xl">
                    Cancel
                  </button>
                  <button
                    onClick={() => { handleAddToCart(selectedItem); setSelectedItem(null) }}
                    className="btn-primary flex-[2] rounded-xl"
                  >
                    Add to Cart · ₹{selectedItem.price}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  )
}

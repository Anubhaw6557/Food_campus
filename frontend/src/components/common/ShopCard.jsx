import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Star, Clock, Store, Tag } from 'lucide-react'
import { getFullImageUrl } from '../../utils/image'

export default function ShopCard({ shop, foodCourtId }) {
    const isOpen = shop.is_open !== false
    const fallbackImg = `/images/shops/shop${(shop.id % 3) || 3}.png`

    return (
        <Link to={`/food-courts/${foodCourtId}/shops/${shop.id}`} className="block h-full">
            <motion.div
                whileHover={{ y: -6 }}
                transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                className="relative overflow-hidden rounded-2xl border border-border bg-bg-card group shadow-card hover:shadow-card-hover hover:border-primary/30 transition-all duration-300 h-full"
            >
                {/* Closed overlay */}
                {!isOpen && (
                    <div className="absolute inset-0 bg-black/55 backdrop-blur-[2px] z-20 flex items-center justify-center rounded-2xl">
                        <span className="bg-danger/80 text-white font-bold px-4 py-2 rounded-xl backdrop-blur-md text-sm shadow-lg">
                            Currently Closed
                        </span>
                    </div>
                )}

                {/* ── Thumbnail Image ── */}
                <div className="relative h-44 overflow-hidden bg-bg-elevated">
                    <img
                        src={shop.image || shop.image_url
                            ? getFullImageUrl(shop.image || shop.image_url)
                            : fallbackImg}
                        alt={shop.name}
                        className={`w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 ${!isOpen ? 'grayscale' : ''}`}
                        onError={(e) => { e.target.src = fallbackImg }}
                    />

                    {/* Subtle bottom gradient */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

                    {/* Promo tag */}
                    {shop.promo && (
                        <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary/90 backdrop-blur-sm text-white text-[10px] font-bold uppercase tracking-widest shadow-glow-sm z-10">
                            <Tag className="w-2.5 h-2.5" /> {shop.promo}
                        </span>
                    )}

                    {/* Delivery time pill */}
                    <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 bg-black/50 backdrop-blur-md text-white text-xs font-semibold px-2.5 py-1 rounded-full border border-white/10">
                        <Clock className="w-3 h-3" />
                        {shop.delivery_time || '25-30 min'}
                    </span>
                </div>

                {/* ── Card Info ── */}
                <div className="p-4">
                    {/* Name + Rating row */}
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                        <h3 className="text-sm font-display font-bold text-text-primary group-hover:text-primary transition-colors duration-200 line-clamp-1 leading-tight">
                            {shop.name}
                        </h3>
                        <span className="inline-flex items-center gap-0.5 shrink-0 text-xs font-bold text-yellow-400">
                            <Star className="w-3 h-3 fill-yellow-400" />
                            {shop.rating || '4.2'}
                        </span>
                    </div>

                    {/* Cuisine */}
                    <p className="text-xs text-text-secondary line-clamp-1 mb-3">
                        {shop.cuisine || 'Fast Food • Beverages'}
                    </p>

                    {/* Footer row */}
                    <div className="flex items-center gap-2 text-[11px] text-text-muted pt-3 border-t border-border">
                        <Store className="w-3 h-3 shrink-0" />
                        <span>Min ₹{shop.min_order_amount || 99}</span>
                        <span className="w-px h-3 bg-border" />
                        <span>FSSAI Certified</span>
                    </div>
                </div>
            </motion.div>
        </Link>
    )
}

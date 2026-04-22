import { motion } from 'framer-motion'
import { Wifi, WifiOff, Clock } from 'lucide-react'

export function StatusToggle({ status, onToggle, isPending }) {
    const isAvailable = status === 'available'
    const isBusy = status === 'busy'

    return (
        <div className="glass-card p-6 border border-border flex items-center justify-between">
            <div>
                <h3 className="font-display font-bold text-lg mb-1 flex items-center gap-2">
                    Status:
                    {isAvailable && <span className="text-success flex items-center gap-1"><Wifi className="w-5 h-5" /> Available</span>}
                    {isBusy && <span className="text-warning flex items-center gap-1"><Clock className="w-5 h-5" /> Busy</span>}
                    {!isAvailable && !isBusy && <span className="text-text-muted flex items-center gap-1"><WifiOff className="w-5 h-5" /> Offline</span>}
                </h3>
                <p className="text-sm text-text-secondary">
                    {isAvailable ? "You are receiving new assignment requests." : "You are currently not receiving new orders."}
                </p>
            </div>

            <button
                onClick={() => onToggle(isAvailable ? 'offline' : 'available')}
                disabled={isPending || isBusy}
                className={`relative w-20 h-10 rounded-full transition-colors flex items-center px-1 ${isAvailable ? 'bg-success' : isBusy ? 'bg-warning' : 'bg-bg-elevated border border-border'
                    } ${isPending || isBusy ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
                <motion.div
                    layout
                    transition={{ type: "spring", stiffness: 700, damping: 30 }}
                    className={`w-8 h-8 rounded-full bg-white shadow-md ${!isAvailable && !isBusy ? 'ml-0' : 'ml-auto'}`}
                />
            </button>
        </div>
    )
}

export function EarningsCard({ earnings, deliveriesCount }) {
    const amount = parseFloat(earnings) || 0
    return (
        <div className="glass-card p-6 border border-border bg-gradient-to-br from-bg-surface to-primary/10">
            <h3 className="text-sm text-text-secondary font-bold uppercase tracking-wider mb-2">Today's Earnings</h3>
            <div className="flex items-end justify-between">
                <div className="text-4xl font-display font-bold text-primary">₹{amount.toFixed(2)}</div>
                <div className="text-right">
                    <div className="text-lg font-bold">{deliveriesCount}</div>
                    <div className="text-xs text-text-muted">Deliveries</div>
                </div>
            </div>
            <div className="mt-4 h-2 bg-bg-base/50 rounded-full overflow-hidden border border-border">
                <div className="h-full bg-primary" style={{ width: `${Math.min(100, (amount / 1000) * 100)}%` }} />
            </div>
            <p className="text-xs text-text-secondary mt-2">Daily Goal: ₹1000</p>
        </div>
    )
}


import { Package, MapPin, Navigation } from 'lucide-react'
import { Link } from 'react-router-dom'

export function ActiveDeliveryCard({ delivery }) {
    if (!delivery) return null

    return (
        <div className="glass-card overflow-hidden border border-primary/30 shadow-[0_0_20px_rgba(255,87,34,0.15)] relative">
            <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-primary to-indigo-400 animate-pulse" />

            <div className="p-5 border-b border-border bg-primary/5">
                <div className="flex justify-between items-center mb-2">
                    <span className="px-2 py-1 bg-primary text-white text-xs font-bold uppercase tracking-wider rounded">Current Mission</span>
                    <span className="text-xs font-mono text-text-secondary">#{delivery.order?.id || delivery.id}</span>
                </div>
                <h3 className="font-display font-bold text-lg">{delivery.shop_name || delivery.order?.shop_name || 'Food Campus'} → {delivery.order?.delivery_address || delivery.delivery_address}</h3>
            </div>

            <div className="p-5 flex gap-4">
                <div className="w-12 h-12 rounded-full bg-bg-elevated flex items-center justify-center shrink-0 border border-border text-primary">
                    <Package className="w-6 h-6" />
                </div>
                <div className="flex-1">
                    <p className="font-semibold text-text-primary mb-0.5">{delivery.order?.customer_name || 'Customer'}</p>
                    <p className="text-sm text-text-secondary flex items-start gap-1">
                        <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                        <span className="line-clamp-2">{delivery.order?.delivery_address}</span>
                    </p>
                </div>
            </div>

            <div className="p-3 bg-bg-surface/50 border-t border-border flex">
                <Link to={`/agent/delivery/${delivery.id}`} className="btn-primary w-full shadow-glow flex items-center justify-center gap-2">
                    <Navigation className="w-4 h-4" /> View Details & Navigate
                </Link>
            </div>
        </div>
    )
}

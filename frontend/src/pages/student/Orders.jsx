import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { format } from 'date-fns'
import {
  Package, Clock, CheckCircle2, XCircle, ArrowRight,
  RefreshCw, Utensils, AlertCircle, Star, ChevronDown
} from 'lucide-react'
import { useOrders } from '../../hooks/useOrders'
import { useCreateReview } from '../../hooks/useReviews'

// ─── Constants ────────────────────────────────────────────────────────────────

const STATUS_CONFIG = {
  'PLACED':           { color: 'text-warning-light bg-warning/20 border-warning/30', icon: Clock, label: 'Placed' },
  'PENDING':          { color: 'text-warning-light bg-warning/20 border-warning/30', icon: Clock, label: 'Pending' },
  'ACCEPTED':         { color: 'text-info-light bg-info/20 border-info/30', icon: CheckCircle2, label: 'Accepted' },
  'PREPARING':        { color: 'text-info-light bg-info/20 border-info/30', icon: Utensils, label: 'Cooking' },
  'READY':            { color: 'text-primary-light bg-primary/20 border-primary/30', icon: Package, label: 'Ready for Pickup' },
  'PICKED':           { color: 'text-primary-light bg-primary/20 border-primary/30', icon: Package, label: 'Picked Up' },
  'OUT_FOR_DELIVERY': { color: 'text-primary-light bg-primary/20 border-primary/30', icon: ArrowRight, label: 'On the Way' },
  'DELIVERED':        { color: 'text-success-light bg-success/20 border-success/30', icon: CheckCircle2, label: 'Delivered' },
  'CANCELLED':        { color: 'text-danger-light bg-danger/20 border-danger/30', icon: XCircle, label: 'Cancelled' },
}

// ─── Inline Review Widget ──────────────────────────────────────────────────────

function ReviewWidget({ order }) {
  const { mutate: submitReview, isPending } = useCreateReview()
  const [open, setOpen] = useState(false)
  const [rating, setRating] = useState(5)
  const [hovered, setHovered] = useState(0)
  const [comment, setComment] = useState('')
  const [done, setDone] = useState(false)

  if (order.status !== 'DELIVERED') return null

  if (done) {
    return (
      <div className="mt-3 flex items-center gap-2 text-success text-sm font-semibold">
        <CheckCircle2 className="w-4 h-4" /> Review submitted — thanks!
      </div>
    )
  }

  return (
    <div className="mt-3">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-1.5 text-sm font-semibold text-warning hover:text-warning-light transition-colors"
      >
        <Star className="w-4 h-4 fill-warning" />
        Rate this order
        <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="pt-3 space-y-3">
              {/* Stars */}
              <div className="flex gap-1 items-center">
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHovered(star)}
                    onMouseLeave={() => setHovered(0)}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-7 h-7 transition-colors ${
                        (hovered || rating) >= star ? 'fill-warning text-warning' : 'text-text-muted'
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-2 text-xs font-bold text-text-secondary">
                  {['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent!'][hovered || rating]}
                </span>
              </div>

              {/* Comment */}
              <textarea
                value={comment}
                onChange={e => setComment(e.target.value)}
                placeholder="Write a quick review… (optional)"
                className="input-field w-full h-16 resize-none text-sm"
              />

              <button
                disabled={isPending}
                onClick={() => {
                  if (!order.shop) return
                  submitReview(
                    { shop_id: order.shop, rating, comment },
                    { onSuccess: () => { setDone(true); setOpen(false) } }
                  )
                }}
                className="btn-primary text-sm py-2 px-5 shadow-glow flex items-center gap-1.5"
              >
                <Star className="w-3.5 h-3.5" />
                {isPending ? 'Submitting…' : 'Submit Review'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Skeletons & Empty State ───────────────────────────────────────────────────

function OrderSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="glass-card p-6 h-[180px] w-full skeleton border border-border" />
      ))}
    </div>
  )
}

function EmptyState({ isPast }) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center glass-card border border-border mt-8 min-h-[300px]">
      <div className="w-24 h-24 bg-bg-elevated rounded-full flex items-center justify-center mb-6">
        <Package className="w-10 h-10 text-text-muted" />
      </div>
      <h3 className="text-xl font-display font-semibold mb-2">
        {isPast ? "No past orders yet" : "No active orders"}
      </h3>
      <p className="text-text-secondary max-w-sm mb-6">
        {isPast
          ? "You haven't completed any orders yet."
          : "You don't have any food on the way right now. Time to explore!"
        }
      </p>
      {!isPast && (
        <Link to="/food-courts" className="btn-primary shadow-glow">
          Order Now
        </Link>
      )}
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function Orders() {
  const { data: orders, isLoading, isError, refetch } = useOrders()
  const [activeTab, setActiveTab] = useState('ACTIVE')

  const { activeOrders, pastOrders } = useMemo(() => {
    if (!orders) return { activeOrders: [], pastOrders: [] }

    const active = orders.filter(o =>
      ['PLACED', 'PENDING', 'ACCEPTED', 'PREPARING', 'READY', 'PICKED', 'OUT_FOR_DELIVERY'].includes(o.status)
    ).sort((a, b) => new Date(b.created_at) - new Date(a.created_at))

    const past = orders.filter(o =>
      ['DELIVERED', 'CANCELLED'].includes(o.status)
    ).sort((a, b) => new Date(b.created_at) - new Date(a.created_at))

    return { activeOrders: active, pastOrders: past }
  }, [orders])

  const displayedOrders = activeTab === 'ACTIVE' ? activeOrders : pastOrders

  if (isError) {
    return (
      <div className="min-h-screen bg-bg-base flex flex-col items-center justify-center p-6 text-center">
        <AlertCircle className="w-16 h-16 text-danger mb-4" />
        <h2 className="text-xl font-display font-semibold mb-2">Failed to load orders</h2>
        <button onClick={refetch} className="btn-primary mt-4">Try Again</button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg-base pt-24 pb-20 px-4 md:px-6">
      <div className="max-w-[800px] mx-auto">

        <h1 className="text-3xl font-display font-bold mb-8">Your Orders</h1>

        {/* Tabs */}
        <div className="flex bg-bg-surface p-1 rounded-xl mb-8 border border-border">
          <button
            onClick={() => setActiveTab('ACTIVE')}
            className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${activeTab === 'ACTIVE'
              ? 'bg-bg-elevated text-text-primary shadow shadow-black/20 border border-border'
              : 'text-text-secondary hover:text-text-primary'
              }`}
          >
            Active Orders ({activeOrders.length})
          </button>
          <button
            onClick={() => setActiveTab('PAST')}
            className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${activeTab === 'PAST'
              ? 'bg-bg-elevated text-text-primary shadow shadow-black/20 border border-border'
              : 'text-text-secondary hover:text-text-primary'
              }`}
          >
            Past Orders ({pastOrders.length})
          </button>
        </div>

        {/* List Content */}
        {isLoading ? (
          <OrderSkeleton />
        ) : displayedOrders.length === 0 ? (
          <EmptyState isPast={activeTab === 'PAST'} />
        ) : (
          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {displayedOrders.map((order) => {
                const config = STATUS_CONFIG[order.status] || STATUS_CONFIG['PENDING']
                const StatusIcon = config.icon
                const orderDate = order.created_at ? format(new Date(order.created_at), 'MMM dd, yyyy • hh:mm a') : 'Unknown Date'

                return (
                  <motion.div
                    layout
                    key={order.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="glass-card overflow-hidden border border-border hover:border-border-hover transition-colors"
                  >
                    {/* Card Header */}
                    <div className="p-5 border-b border-border bg-bg-surface/50 flex flex-wrap justify-between items-center gap-4">
                      <div>
                        <p className="text-xs text-text-muted font-bold tracking-widest uppercase mb-1">
                          Order #{order.id}
                        </p>
                        <p className="text-sm font-medium text-text-secondary">{orderDate}</p>
                      </div>

                      <div className={`px-3 py-1.5 rounded-full border text-xs font-bold uppercase tracking-wide flex items-center gap-1.5 ${config.color}`}>
                        <StatusIcon className="w-3.5 h-3.5" />
                        {config.label}
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="p-5">
                      <div className="flex flex-col md:flex-row gap-5 md:items-start justify-between">

                        {/* Shop & Items Summary */}
                        <div className="flex-1">
                          <h3 className="text-lg font-display font-bold text-text-primary mb-1">
                            {order.shop_name || order.shop?.name || 'Campus Kitchen'}
                          </h3>
                          <p className="text-sm text-text-secondary leading-relaxed line-clamp-2">
                            {order.items?.length || 0} items • {order.items?.map(i => i.menu_item_details?.name || i.menu_item_name).join(', ')}
                          </p>

                          {/* ── Inline Review Widget (Past / Delivered only) ── */}
                          {activeTab === 'PAST' && <ReviewWidget order={order} />}
                        </div>

                        {/* Total & Action */}
                        <div className="flex items-center justify-between md:flex-col md:items-end gap-3 shrink-0">
                          <span className="text-xl font-mono font-bold text-primary">₹{order.total_price || order.total_amount || '—'}</span>

                          {order.status === 'CANCELLED' ? (
                            <button disabled className="bg-danger/10 border border-danger/30 text-danger-light py-2 px-6 rounded-lg text-sm font-bold uppercase tracking-wider cursor-not-allowed opacity-70">
                              Cancelled
                            </button>
                          ) : activeTab === 'ACTIVE' ? (
                            <Link
                              to={`/orders/${order.id}/track`}
                              className="btn-primary py-2 px-6 shadow-glow text-sm"
                            >
                              Track Live
                            </Link>
                          ) : (
                            <Link
                              to={`/orders/${order.id}/track`}
                              className="flex items-center gap-2 bg-bg-elevated hover:bg-bg-surface border border-border px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
                            >
                              View Details
                            </Link>
                          )}
                        </div>

                      </div>
                    </div>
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

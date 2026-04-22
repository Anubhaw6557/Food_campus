import { useParams, useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft, Package, MapPin, Clock, CheckCircle2, XCircle,
  Utensils, ArrowRight, Store, Navigation
} from 'lucide-react'
import { useOrder } from '../../hooks/useOrders'
import { format } from 'date-fns'

const STATUS_CONFIG = {
  'PENDING': { color: 'text-warning-light bg-warning/20 border-warning/30', icon: Clock, label: 'Pending' },
  'ACCEPTED': { color: 'text-info-light   bg-info/20   border-info/30', icon: CheckCircle2, label: 'Accepted' },
  'PREPARING': { color: 'text-info-light   bg-info/20   border-info/30', icon: Utensils, label: 'Preparing' },
  'READY': { color: 'text-primary-light bg-primary/20 border-primary/30', icon: Package, label: 'Ready for Pickup' },
  'OUT_FOR_DELIVERY': { color: 'text-primary-light bg-primary/20 border-primary/30', icon: ArrowRight, label: 'Out for Delivery' },
  'DELIVERED': { color: 'text-success-light bg-success/20 border-success/30', icon: CheckCircle2, label: 'Delivered' },
  'CANCELLED': { color: 'text-danger-light  bg-danger/20  border-danger/30', icon: XCircle, label: 'Cancelled' },
}

const STEPS = ['PENDING', 'ACCEPTED', 'PREPARING', 'READY', 'OUT_FOR_DELIVERY', 'DELIVERED']

export default function OrderDetail() {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const { data: order, isLoading, isError } = useOrder(orderId)

  if (isLoading) {
    return (
      <div className="min-h-screen bg-bg-base flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary rounded-full animate-spin border-t-transparent" />
      </div>
    )
  }

  if (isError || !order) {
    return (
      <div className="min-h-screen bg-bg-base flex flex-col items-center justify-center p-6 text-center">
        <Package className="w-16 h-16 text-danger mb-4" />
        <h2 className="text-xl font-bold mb-2">Order not found</h2>
        <button onClick={() => navigate('/orders')} className="btn-primary mt-4">Back to Orders</button>
      </div>
    )
  }

  const config = STATUS_CONFIG[order.status] || STATUS_CONFIG['PENDING']
  const StatusIcon = config.icon
  const currentStep = STEPS.indexOf(order.status)
  const orderDate = order.created_at ? format(new Date(order.created_at), 'MMM dd, yyyy • hh:mm a') : '—'

  return (
    <div className="min-h-screen bg-bg-base pt-24 pb-20 px-4 md:px-6">
      <div className="max-w-[800px] mx-auto">

        {/* Back + Title */}
        <div className="flex items-center gap-3 mb-8">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-full bg-bg-surface border border-border flex items-center justify-center hover:bg-bg-elevated transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-text-primary" />
          </button>
          <div>
            <h1 className="text-2xl md:text-3xl font-display font-bold text-text-primary">
              Order #{order.id}
            </h1>
            <p className="text-sm text-text-secondary">{orderDate}</p>
          </div>
          <div className={`ml-auto flex items-center gap-1.5 px-3 py-1.5 border rounded-full text-xs font-bold uppercase tracking-wide ${config.color}`}>
            <StatusIcon className="w-3.5 h-3.5" />
            {config.label}
          </div>
        </div>

        <div className="space-y-6">

          {/* Status Timeline (only for non-cancelled) */}
          {order.status !== 'CANCELLED' && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-6 border border-border"
            >
              <h3 className="text-sm font-bold text-text-muted uppercase tracking-wider mb-6">Order Progress</h3>
              <div className="flex items-start justify-between relative">
                {/* Connecting line */}
                <div className="absolute top-4 left-4 right-4 h-0.5 bg-border" />
                <div
                  className="absolute top-4 left-4 h-0.5 bg-primary transition-all"
                  style={{ width: `${currentStep < 0 ? 0 : (currentStep / (STEPS.length - 1)) * 100}%` }}
                />

                {STEPS.map((step, i) => {
                  const past = i < currentStep
                  const active = i === currentStep
                  const labels = ['Placed', 'Accepted', 'Cooking', 'Ready', 'On Way', 'Done']
                  return (
                    <div key={step} className="flex flex-col items-center relative z-10" style={{ flex: 1 }}>
                      <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${active ? 'bg-primary border-primary shadow-glow'
                          : past ? 'bg-primary/30 border-primary/50'
                            : 'bg-bg-elevated border-border'
                        }`}>
                        {past ? <CheckCircle2 className="w-4 h-4 text-primary" />
                          : active ? <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
                            : <span className="w-2 h-2 bg-border rounded-full" />}
                      </div>
                      <span className={`text-[10px] font-bold mt-2 text-center leading-tight ${active ? 'text-primary-light' : past ? 'text-text-secondary' : 'text-text-muted'
                        }`}>{labels[i]}</span>
                    </div>
                  )
                })}
              </div>

              {/* Track button for active orders */}
              {!['DELIVERED', 'CANCELLED'].includes(order.status) && (
                <Link
                  to={`/orders/${order.id}/track`}
                  className="btn-primary w-full mt-6 flex items-center justify-center gap-2 shadow-glow"
                >
                  <Navigation className="w-4 h-4" /> Track Live
                </Link>
              )}
            </motion.div>
          )}

          {/* Shop Info */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="glass-card p-5 border border-border flex items-center gap-4"
          >
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <Store className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-xs font-bold text-text-muted uppercase tracking-wider mb-1">From</p>
              <h3 className="font-display font-bold text-lg">{order.shop?.name || 'Campus Kitchen'}</h3>
            </div>
          </motion.div>

          {/* Items List */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card border border-border overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-border bg-bg-surface/50">
              <h3 className="font-display font-bold">Order Items</h3>
            </div>
            <ul className="divide-y divide-border">
              {(order.items || []).map((item, i) => (
                <li key={i} className="px-5 py-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 text-xs font-bold text-text-muted bg-bg-surface rounded flex items-center justify-center border border-border">
                      {item.quantity}x
                    </span>
                    <span className="font-medium">{item.menu_item_name || item.name || '—'}</span>
                  </div>
                  <span className="font-mono text-sm font-semibold text-text-primary">
                    ₹{((item.unit_price || item.price || 0) * item.quantity).toFixed(2)}
                  </span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Delivery Address */}
          {order.delivery_address && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="glass-card p-5 border border-border flex items-start gap-4"
            >
              <MapPin className="w-5 h-5 text-warning mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-bold text-text-muted uppercase tracking-wider mb-1">Delivery Address</p>
                <p className="font-medium text-text-primary">{order.delivery_address}</p>
              </div>
            </motion.div>
          )}

          {/* Price Breakdown */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card p-6 border border-border"
          >
            <h3 className="font-display font-bold mb-4">Payment Summary</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-text-secondary">
                <span>Subtotal</span>
                <span className="font-mono">₹{order.subtotal || order.total_amount}</span>
              </div>
              {order.delivery_charge != null && (
                <div className="flex justify-between text-text-secondary">
                  <span>Delivery Fee</span>
                  <span className="font-mono">{order.delivery_charge === 0 ? <span className="text-success">Free</span> : `₹${order.delivery_charge}`}</span>
                </div>
              )}
              {order.discount_amount > 0 && (
                <div className="flex justify-between text-success-light">
                  <span>Discount</span>
                  <span className="font-mono">- ₹{order.discount_amount}</span>
                </div>
              )}
              <div className="h-px bg-border" />
              <div className="flex justify-between font-bold text-base">
                <span>Total Paid</span>
                <span className="font-mono text-primary text-lg">₹{order.total_amount}</span>
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </div>
  )
}

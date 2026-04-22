import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  History, Target, TrendingUp, Bell, Check, X,
  ShoppingBag, MapPin, Clock, Loader2
} from 'lucide-react'
import { StatusToggle, EarningsCard, ActiveDeliveryCard } from '../../components/agent/DashboardCards'
import {
  useAgentStatus, useUpdateAgentStatus, useAgentDeliveries,
  useAgentPendingOrders, useAcceptAssignment, useRejectAssignment
} from '../../hooks/useAgent'

// ─── Pending Order Card ────────────────────────────────────────────────────────
function PendingOrderCard({ assignment, onAccept, onReject, isProcessing }) {
  const order = assignment.order || {}
  const items = order.items || []

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 60, scale: 0.94 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
      className="relative glass-card border border-warning/40 bg-gradient-to-br from-warning/5 to-transparent overflow-hidden"
    >
      {/* Pulsing top bar */}
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-warning animate-pulse" />

      <div className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between mb-3 gap-3">
          <div>
            <p className="text-xs text-warning font-bold uppercase tracking-wider mb-0.5 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-warning animate-pulse inline-block" />
              New Order Request
            </p>
            <p className="font-display font-bold text-base">
              {order.shop_name || 'Food Campus'}
            </p>
            <p className="text-xs text-text-secondary">
              Order #{order.order_number || order.id}
            </p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-xl font-display font-bold text-primary">
              ₹{parseFloat(order.total_price || 0).toFixed(2)}
            </p>
            <p className="text-xs text-text-muted">{order.payment_method || 'COD'}</p>
          </div>
        </div>

        {/* Items summary */}
        {items.length > 0 && (
          <div className="bg-bg-surface/70 rounded-lg p-3 mb-3 border border-border/50">
            <p className="text-xs text-text-muted uppercase tracking-wider font-bold mb-1.5 flex items-center gap-1">
              <ShoppingBag className="w-3 h-3" /> Items ({order.items_count || items.length})
            </p>
            <div className="space-y-1">
              {items.slice(0, 3).map((item, i) => (
                <p key={i} className="text-sm">
                  <span className="font-semibold">{item.quantity}×</span>{' '}
                  <span className="text-text-secondary">
                    {item.menu_item_details?.name || `Item #${item.menu_item}`}
                  </span>
                </p>
              ))}
              {items.length > 3 && (
                <p className="text-xs text-text-muted">+{items.length - 3} more items</p>
              )}
            </div>
          </div>
        )}

        {/* Delivery address */}
        {order.delivery_address && (
          <div className="flex items-start gap-2 mb-4 text-sm text-text-secondary">
            <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <span className="line-clamp-2">{order.delivery_address}</span>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex gap-3">
          <button
            onClick={() => onReject(assignment.id)}
            disabled={isProcessing}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-border hover:bg-danger/10 hover:border-danger/50 hover:text-danger transition-all text-sm font-semibold disabled:opacity-50"
          >
            {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <X className="w-4 h-4" />}
            Decline
          </button>
          <button
            onClick={() => onAccept(assignment.id)}
            disabled={isProcessing}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-success/90 hover:bg-success text-white transition-all text-sm font-bold shadow-[0_0_20px_rgba(34,197,94,0.25)] disabled:opacity-50"
          >
            {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
            Accept
          </button>
        </div>
      </div>
    </motion.div>
  )
}

// ─── Main Dashboard ────────────────────────────────────────────────────────────
export default function AgentDashboard() {
  const { data: statusData, isLoading: isStatusLoading } = useAgentStatus()
  const { data: deliveries, isLoading: isDeliveriesLoading } = useAgentDeliveries({ active: 'true' })
  const { data: pendingOrders = [], isLoading: isPendingLoading } = useAgentPendingOrders()
  const updateStatus = useUpdateAgentStatus()
  const acceptAssignment = useAcceptAssignment()
  const rejectAssignment = useRejectAssignment()

  // Track previous pending count to play notification bell
  const prevCount = useRef(0)
  useEffect(() => {
    if (pendingOrders.length > prevCount.current && prevCount.current !== 0) {
      // New order arrived — could trigger a sound here
    }
    prevCount.current = pendingOrders.length
  }, [pendingOrders.length])

  // Filter latest or active delivery
  const activeDelivery = deliveries?.find(d =>
    ['ACCEPTED', 'PICKED_UP', 'OUT_FOR_DELIVERY', 'accepted', 'picked_up', 'out_for_delivery', 'preparing', 'ready_for_pickup'].includes(d.status.toUpperCase())
    || ['accepted', 'picked_up', 'out_for_delivery', 'preparing', 'ready_for_pickup'].includes(d.status.toLowerCase())
  )

  const handleToggle = (newStatus) => {
    updateStatus.mutate({ status: newStatus })
  }

  return (
    <div className="min-h-screen bg-bg-base pt-24 pb-20 px-4 md:px-6">
      <div className="max-w-[800px] mx-auto space-y-8">

        <div className="mb-8">
          <h1 className="text-3xl font-display font-bold mb-2">Agent Dashboard</h1>
          <p className="text-text-secondary">Welcome back. Manage your deliveries and earnings.</p>
        </div>

        {/* Status Toggle */}
        <StatusToggle
          status={statusData?.status || 'offline'}
          onToggle={handleToggle}
          isPending={updateStatus.isPending || isStatusLoading}
        />

        {/* ── NEW ORDER REQUESTS ─────────────────────────────────────────────── */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-display font-bold flex items-center gap-2">
              <Bell className="w-5 h-5 text-warning" />
              New Order Requests
              {pendingOrders.length > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-warning text-bg-base text-xs font-black"
                >
                  {pendingOrders.length}
                </motion.span>
              )}
            </h2>
            {isPendingLoading && (
              <span className="text-xs text-text-muted flex items-center gap-1">
                <Loader2 className="w-3 h-3 animate-spin" /> Checking…
              </span>
            )}
          </div>

          <AnimatePresence mode="popLayout">
            {pendingOrders.length > 0 ? (
              pendingOrders.map(assignment => (
                <PendingOrderCard
                  key={assignment.id}
                  assignment={assignment}
                  onAccept={(id) => acceptAssignment.mutate(id)}
                  onReject={(id) => rejectAssignment.mutate(id)}
                  isProcessing={acceptAssignment.isPending || rejectAssignment.isPending}
                />
              ))
            ) : (
              <motion.div
                key="no-pending"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="glass-card p-5 border border-border text-center text-text-muted text-sm bg-bg-surface/40 flex items-center justify-center gap-2"
              >
                <Clock className="w-4 h-4" />
                {statusData?.status === 'available'
                  ? 'Waiting for new orders… (auto-refreshes every 15s)'
                  : 'Set your status to Available to receive orders'}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── Stats Grid ─────────────────────────────────────────────────────── */}
        <div className="grid sm:grid-cols-2 gap-6">
          <EarningsCard
            earnings={statusData?.today_earnings || 0}
            deliveriesCount={statusData?.today_deliveries || 0}
          />

          <div className="glass-card p-6 border border-border flex flex-col justify-between">
            <div>
              <h3 className="text-sm text-text-secondary font-bold uppercase tracking-wider flex items-center gap-2 mb-4">
                <Target className="w-4 h-4" /> Quick Stats
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center bg-bg-surface p-3 rounded-lg border border-border">
                  <span className="text-sm">Rating</span>
                  <span className="font-bold flex items-center gap-1 text-warning">
                    {parseFloat(statusData?.rating || 4.9).toFixed(1)} <TrendingUp className="w-3.5 h-3.5" />
                  </span>
                </div>
                <div className="flex justify-between items-center bg-bg-surface p-3 rounded-lg border border-border">
                  <span className="text-sm">Active Deliveries</span>
                  <span className="font-bold">{statusData?.active_deliveries ?? 0}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Current Assignment ─────────────────────────────────────────────── */}
        <div className="space-y-4">
          <h2 className="text-xl font-display font-bold flex items-center justify-between">
            Current Assignment
            {activeDelivery && (
              <span className="text-xs bg-primary/20 text-primary-light px-2 py-1 rounded-full uppercase tracking-wider">
                {activeDelivery.status.replace(/_/g, ' ')}
              </span>
            )}
          </h2>

          {isDeliveriesLoading ? (
            <div className="h-[200px] glass-card skeleton border-border rounded-xl" />
          ) : activeDelivery ? (
            <ActiveDeliveryCard delivery={activeDelivery} />
          ) : (
            <div className="glass-card p-8 border border-border text-center flex flex-col items-center justify-center min-h-[200px] bg-bg-surface/50">
              <div className="w-16 h-16 rounded-full bg-success/10 text-success flex items-center justify-center mb-4">
                <Target className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold">No active deliveries</h3>
              <p className="text-text-secondary mb-4">Make sure your status is Available to receive orders.</p>
              <button
                onClick={() => handleToggle('available')}
                className="btn-primary"
                disabled={statusData?.status === 'available' || updateStatus.isPending}
              >
                {statusData?.status === 'available' ? 'Searching for orders…' : 'Go Online Now'}
              </button>
            </div>
          )}
        </div>

        {/* ── Links ──────────────────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 gap-4">
          <Link to="/agent/history" className="glass-card p-4 border border-border flex flex-col items-center justify-center gap-2 hover:bg-bg-elevated transition-colors">
            <History className="w-6 h-6 text-primary" />
            <span className="font-semibold text-sm">Delivery History</span>
          </Link>
          <Link to="/agent/earnings" className="glass-card p-4 border border-border flex flex-col items-center justify-center gap-2 hover:bg-bg-elevated transition-colors text-center">
            <TrendingUp className="w-6 h-6 text-success" />
            <span className="font-semibold text-sm">Earnings <br className="sm:hidden" /> Breakdown</span>
          </Link>
        </div>

      </div>
    </div>
  )
}

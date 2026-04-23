import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ShoppingBag, TrendingUp, Package, ChevronRight, Clock,
  CheckCircle2, XCircle, IndianRupee, Utensils, BarChart2
} from 'lucide-react'
import { useOrders } from '../../hooks/useOrders'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../../services/apiClient'
import { toast } from 'sonner'

function useUpdateOrderStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ orderId, status }) => api.patch(`/orders/${orderId}/status/`, { status }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['orders'] }); toast.success('Order updated!') },
    onError: () => toast.error('Failed to update status')
  })
}

function StatCard({ icon: Icon, label, value, color, sub, link }) {
  const card = (
    <motion.div
      whileHover={{ y: -3 }}
      className={`glass-card p-6 border border-border relative overflow-hidden group hover:border-${color}/40 transition-all`}
    >
      <div className={`absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-10 bg-${color} mix-blend-screen pointer-events-none`} />
      <div className={`w-12 h-12 rounded-xl bg-${color}/10 flex items-center justify-center mb-4 border border-${color}/20`}>
        <Icon className={`w-6 h-6 text-${color}`} />
      </div>
      <p className="text-text-secondary text-sm mb-1 font-medium">{label}</p>
      <p className="text-3xl font-display font-bold text-text-primary">{value}</p>
      {sub && <p className="text-xs text-text-muted mt-1">{sub}</p>}
      {link && <ChevronRight className="absolute bottom-5 right-5 w-5 h-5 text-text-muted group-hover:text-text-primary transition-colors" />}
    </motion.div>
  )
  return link ? <Link to={link}>{card}</Link> : card
}

const STATUS_LABELS = {
  PENDING: { label: 'Pending', color: 'text-warning-light bg-warning/20 border-warning/30' },
  ACCEPTED: { label: 'Accepted', color: 'text-info-light bg-info/20 border-info/30' },
  PREPARING: { label: 'Preparing', color: 'text-info-light bg-info/20 border-info/30' },
  READY: { label: 'Ready', color: 'text-primary-light bg-primary/20 border-primary/30' },
}

export default function VendorDashboard() {
  const { data: orders } = useOrders()
  const updateStatus = useUpdateOrderStatus()

  const allOrders = orders || []

  // Sales Summary calculations
  const summary = useMemo(() => {
    const delivered = allOrders.filter(o => o.status === 'DELIVERED')
    const totalRevenue = delivered.reduce((sum, o) => sum + parseFloat(o.total_price || 0), 0)
    const totalItems = delivered.reduce((sum, o) => sum + (o.items?.length || 0), 0)
    return { totalRevenue, deliveredCount: delivered.length, totalItems }
  }, [allOrders])

  const activeOrders = allOrders.filter(o =>
    ['PLACED', 'PENDING', 'ACCEPTED', 'PREPARING', 'READY'].includes(o.status)
  )
  const pendingOrders = allOrders.filter(o => o.status === 'PLACED' || o.status === 'PENDING')

  const navLinks = [
    { to: '/vendor/menu', icon: Package, label: 'Menu Management', desc: 'Control your items and prices' },
    { to: '/vendor/orders', icon: TrendingUp, label: 'All Orders', desc: 'View full order history' },
  ]

  return (
    <div className="min-h-screen bg-bg-base pt-24 pb-20 px-4 md:px-6">
      <div className="max-w-[1200px] mx-auto">

        <div className="mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/20 text-primary-light text-xs font-bold uppercase tracking-wider mb-3 border border-primary/30">
            Vendor Panel
          </div>
          <h1 className="text-4xl font-display font-bold text-text-primary mb-2">Dashboard</h1>
          <p className="text-text-secondary">Manage your shop, menu, and orders.</p>
        </div>

        {/* ── Sales Summary ── */}
        <div className="mb-3">
          <h2 className="text-xl font-display font-bold flex items-center gap-2 mb-4">
            <BarChart2 className="w-5 h-5 text-primary" /> Sales Summary
          </h2>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {[
            { icon: IndianRupee, label: 'Total Revenue', value: `₹${summary.totalRevenue.toFixed(0)}`, color: 'success', sub: 'From completed orders' },
            { icon: ShoppingBag, label: 'Total Orders', value: allOrders.length, color: 'primary', link: '/vendor/orders' },
            { icon: CheckCircle2, label: 'Delivered', value: summary.deliveredCount, color: 'success', sub: 'Successfully completed' },
            { icon: Package, label: 'Active', value: activeOrders.length, color: 'warning', link: '/vendor/orders' },
          ].map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
              <StatCard {...s} />
            </motion.div>
          ))}
        </div>

        {/* ── Pending Orders – Quick Actions ── */}
        {pendingOrders.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mb-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-display font-bold flex items-center gap-2">
                <Clock className="w-5 h-5 text-warning" />
                Pending Orders
                <span className="text-sm font-bold bg-warning/20 text-warning-light border border-warning/30 px-2 py-0.5 rounded-full">{pendingOrders.length}</span>
              </h2>
              <Link to="/vendor/orders" className="text-primary text-sm font-semibold hover:text-primary-light transition-colors">
                View All →
              </Link>
            </div>
            <div className="space-y-3">
              {pendingOrders.map(order => (
                <div key={order.id} className="glass-card p-4 border border-warning/20 bg-warning/5 flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center font-mono text-sm font-bold text-primary shrink-0 border border-border">
                    #{order.id}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold">{order.shop_name || 'Your Shop'}</p>
                    <p className="text-xs text-text-secondary mt-0.5">
                      {order.items?.map(i => `${i.menu_item_details?.name || 'Item'} ×${i.quantity}`).join(', ')}
                    </p>
                    <p className="text-xs text-text-muted mt-0.5">₹{order.total_price} · {order.delivery_address === 'Self Pickup' ? '🏃 Self Pickup' : `📍 ${order.delivery_address}`}</p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => updateStatus.mutate({ orderId: order.id, status: 'ACCEPTED' })}
                      disabled={updateStatus.isPending}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-success/15 text-success-light border border-success/30 text-sm font-bold hover:bg-success/25 transition-colors"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Accept
                    </button>
                    <button
                      onClick={() => updateStatus.mutate({ orderId: order.id, status: 'CANCELLED' })}
                      disabled={updateStatus.isPending}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-danger/15 text-danger-light border border-danger/30 text-sm font-bold hover:bg-danger/25 transition-colors"
                    >
                      <XCircle className="w-4 h-4" /> Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* ── In-progress Orders ── */}
        {activeOrders.filter(o => o.status !== 'PLACED' && o.status !== 'PENDING').length > 0 && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="mb-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-display font-bold flex items-center gap-2">
                <Utensils className="w-5 h-5 text-info" /> In Progress
              </h2>
            </div>
            <div className="space-y-3">
              {activeOrders.filter(o => o.status !== 'PLACED' && o.status !== 'PENDING').map(order => {
                const cfg = STATUS_LABELS[order.status] || STATUS_LABELS.ACCEPTED
                const nextStatus = { ACCEPTED: 'PREPARING', PREPARING: 'READY' }[order.status]
                const nextLabel = { ACCEPTED: 'Start Preparing', PREPARING: 'Mark Ready' }[order.status]
                return (
                  <div key={order.id} className="glass-card p-4 border border-border flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center font-mono text-sm font-bold text-primary shrink-0 border border-border">
                      #{order.id}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-semibold">{order.shop_name || 'Your Shop'}</p>
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${cfg.color}`}>{cfg.label}</span>
                      </div>
                      <p className="text-xs text-text-secondary">{order.items?.length || 0} items · ₹{order.total_price}</p>
                    </div>
                    {nextStatus && (
                      <button
                        onClick={() => updateStatus.mutate({ orderId: order.id, status: nextStatus })}
                        disabled={updateStatus.isPending}
                        className="px-4 py-2 rounded-xl bg-primary/15 text-primary-light border border-primary/30 text-sm font-bold hover:bg-primary/25 transition-colors shrink-0"
                      >
                        {nextLabel} →
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          </motion.div>
        )}

        {/* Navigation Grid */}
        <h2 className="text-xl font-display font-bold mb-4">Quick Access</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {navLinks.map((n, i) => (
            <motion.div key={n.to} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 + i * 0.05 }}>
              <Link to={n.to}>
                <motion.div whileHover={{ y: -3 }} className="glass-card p-5 border border-border hover:border-primary/40 transition-all group flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                    <n.icon className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold group-hover:text-primary transition-colors">{n.label}</p>
                    <p className="text-xs text-text-secondary line-clamp-1 mt-0.5">{n.desc}</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-text-muted group-hover:text-primary transition-colors shrink-0" />
                </motion.div>
              </Link>
            </motion.div>
          ))}
        </div>

      </div>
    </div>
  )
}

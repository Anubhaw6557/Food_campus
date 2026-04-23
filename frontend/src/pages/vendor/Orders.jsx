import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  Package, Clock, CheckCircle2, XCircle, Utensils, ArrowRight,
  Search, RefreshCw, ChevronDown
} from 'lucide-react'
import { format } from 'date-fns'
import { useOrders } from '../../hooks/useOrders'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../../services/apiClient'
import { toast } from 'sonner'

const STATUS_CONFIG = {
  'PLACED':   { color: 'text-warning-light bg-warning/20 border-warning/30', icon: Clock, label: 'Placed' },
  'PENDING':  { color: 'text-warning-light bg-warning/20 border-warning/30', icon: Clock, label: 'Pending' },
  'ACCEPTED': { color: 'text-info-light   bg-info/20   border-info/30', icon: CheckCircle2, label: 'Accepted' },
  'PREPARING':{ color: 'text-info-light   bg-info/20   border-info/30', icon: Utensils, label: 'Preparing' },
  'READY':    { color: 'text-primary-light bg-primary/20 border-primary/30', icon: Package, label: 'Ready' },
  'OUT_FOR_DELIVERY': { color: 'text-primary-light bg-primary/20 border-primary/30', icon: ArrowRight, label: 'On the Way' },
  'DELIVERED':{ color: 'text-success-light bg-success/20 border-success/30', icon: CheckCircle2, label: 'Delivered' },
  'CANCELLED':{ color: 'text-danger-light  bg-danger/20  border-danger/30', icon: XCircle, label: 'Cancelled' },
}

const STATUS_TRANSITIONS = {
  'PLACED':    ['ACCEPTED', 'CANCELLED'],
  'PENDING':   ['ACCEPTED', 'CANCELLED'],
  'ACCEPTED':  ['PREPARING', 'CANCELLED'],
  'PREPARING': ['READY', 'CANCELLED'],
}

function useUpdateOrderStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ orderId, status }) => api.patch(`/orders/${orderId}/status/`, { status }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['orders'] }); toast.success('Order status updated') },
    onError: () => toast.error('Failed to update status')
  })
}

export default function VendorOrders() {
  const { data: orders, isLoading, isError, refetch } = useOrders()
  const updateStatus = useUpdateOrderStatus()
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('ALL')

  const displayed = useMemo(() => {
    let res = orders || []
    if (filterStatus !== 'ALL') res = res.filter(o => o.status === filterStatus)
    if (search.trim()) {
      const q = search.toLowerCase()
      res = res.filter(o => String(o.id).includes(q) || o.shop?.name?.toLowerCase().includes(q))
    }
    return res.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
  }, [orders, filterStatus, search])

  return (
    <div className="min-h-screen bg-bg-base pt-24 pb-20 px-4 md:px-6">
      <div className="max-w-[1100px] mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold">Orders</h1>
            <p className="text-text-secondary mt-1">Monitor and update all orders.</p>
          </div>
          <button onClick={() => refetch()} className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border bg-bg-surface hover:bg-bg-elevated text-sm font-semibold transition-colors">
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by order # or shop…" className="input-field pl-10 w-full sm:w-64" />
          </div>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
            className="input-field w-full sm:w-auto bg-bg-surface border border-border rounded-xl px-4 py-2.5 text-sm">
            <option value="ALL">All Statuses</option>
            {Object.entries(STATUS_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </div>

        {isLoading ? (
          <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="glass-card h-24 skeleton border border-border" />)}</div>
        ) : isError ? (
          <div className="text-center py-12">
            <p className="text-text-secondary mb-4">Failed to load orders.</p>
            <button onClick={() => refetch()} className="btn-primary">Retry</button>
          </div>
        ) : displayed.length === 0 ? (
          <div className="glass-card p-12 text-center border border-border">
            <Package className="w-14 h-14 text-text-muted mx-auto mb-3 opacity-40" />
            <p className="text-text-secondary">No orders found.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {displayed.map(order => {
              const config = STATUS_CONFIG[order.status] || STATUS_CONFIG['PENDING']
              const StatusIcon = config.icon
              let transitions = [...(STATUS_TRANSITIONS[order.status] || [])]
              if (order.status === 'READY' && order.delivery_address === 'Self Pickup') {
                  transitions.push('DELIVERED')
              }
              const date = order.created_at ? format(new Date(order.created_at), 'MMM dd, hh:mm a') : '—'

              return (
                <motion.div
                  key={order.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="glass-card border border-border overflow-hidden"
                >
                  <div className="p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    {/* Order ID */}
                    <div className="w-14 h-14 rounded-xl bg-bg-elevated flex items-center justify-center font-mono text-sm font-bold text-primary shrink-0 border border-border">
                      #{order.id}
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap gap-2 items-center mb-1">
                        <p className="font-semibold">{order.shop_name || 'Your Shop'}</p>
                        <div className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-xs font-bold ${config.color}`}>
                          <StatusIcon className="w-3 h-3" /> {config.label}
                        </div>
                        {order.delivery_address === 'Self Pickup' && (
                          <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-xs font-bold text-success bg-success/10 border-success/30">
                            🏃 Self Pickup
                          </div>
                        )}
                      </div>
                      <p className="text-xs text-text-secondary">
                        {order.items?.length || 0} items · ₹{order.total_price} · {date}
                      </p>
                    </div>

                    {/* Status Update */}
                    {transitions.length > 0 && (
                      <div className="flex items-center gap-2 shrink-0">
                        {transitions.map(nextStatus => (
                          <button
                            key={nextStatus}
                            onClick={() => updateStatus.mutate({ orderId: order.id, status: nextStatus })}
                            disabled={updateStatus.isPending}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${nextStatus === 'CANCELLED'
                              ? 'border-danger/30 text-danger hover:bg-danger/10'
                              : 'border-primary/30 text-primary-light hover:bg-primary/10'
                              }`}
                          >
                            → {STATUS_CONFIG[nextStatus]?.label || nextStatus}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

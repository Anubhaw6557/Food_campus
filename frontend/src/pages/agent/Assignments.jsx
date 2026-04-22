import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Package, MapPin, Store, CheckCircle, Clock, AlertTriangle, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import { useAgentDeliveries, useUpdateDeliveryStatus } from '../../hooks/useAgent'

const STATUS_LABEL = {
  PENDING: { label: 'Pending Assignment', color: 'text-warning-light bg-warning/20 border-warning/30' },
  ACCEPTED: { label: 'Accepted', color: 'text-info-light   bg-info/20   border-info/30' },
  PICKED_UP: { label: 'Picked Up', color: 'text-primary-light bg-primary/20 border-primary/30' },
}

export default function AgentAssignments() {
  const navigate = useNavigate()
  const { data: allDeliveries, isLoading, refetch } = useAgentDeliveries({})
  const updateStatus = useUpdateDeliveryStatus()

  // Show pending + accepted (not yet picked up)
  const assignments = (allDeliveries || []).filter(d =>
    ['PENDING', 'ACCEPTED'].includes(d.status)
  )

  const handleAccept = (assignmentId) => {
    updateStatus.mutate({ assignmentId, payload: { status: 'ACCEPTED' } }, {
      onSuccess: () => {
        toast.success('Assignment accepted!')
        navigate(`/agent/delivery/${assignmentId}`)
      },
      onError: () => toast.error('Failed to accept assignment')
    })
  }

  const handleDecline = (assignmentId) => {
    if (!window.confirm('Decline this assignment?')) return
    updateStatus.mutate({ assignmentId, payload: { status: 'CANCELLED' } }, {
      onSuccess: () => toast.info('Assignment declined'),
      onError: () => toast.error('Failed to decline')
    })
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-bg-base flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary rounded-full animate-spin border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg-base pt-24 pb-20 px-4 md:px-6">
      <div className="max-w-[800px] mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold mb-1">Assignments</h1>
            <p className="text-text-secondary">Pending and active delivery requests.</p>
          </div>
          <button
            onClick={() => refetch()}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border bg-bg-surface hover:bg-bg-elevated text-sm font-semibold transition-colors"
          >
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
        </div>

        {assignments.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-12 border border-border text-center flex flex-col items-center min-h-[300px] justify-center"
          >
            <div className="w-20 h-20 rounded-full bg-success/10 text-success flex items-center justify-center mb-5">
              <CheckCircle className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-display font-bold mb-2">No pending assignments</h3>
            <p className="text-text-secondary mb-6 max-w-sm">
              You're all caught up! Make sure your status is set to Available to receive new delivery requests.
            </p>
            <button onClick={() => navigate('/agent/availability')} className="btn-primary shadow-glow">
              Check Availability Settings
            </button>
          </motion.div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {assignments.map(assignment => {
                const statusCfg = STATUS_LABEL[assignment.status] || STATUS_LABEL.PENDING
                const order = assignment.order
                const shop = assignment.shop

                return (
                  <motion.div
                    key={assignment.id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    className="glass-card border border-border overflow-hidden"
                  >
                    {/* Top accent bar */}
                    <div className="h-1 w-full bg-gradient-to-r from-primary to-indigo-400" />

                    <div className="p-5">
                      {/* Header Row */}
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center font-mono text-sm font-bold text-primary border border-primary/20">
                            #{order?.id}
                          </div>
                          <div>
                            <p className="font-semibold">{order?.customer_name || 'Customer'}</p>
                            <p className="text-xs text-text-secondary">{order?.customer_phone || '—'}</p>
                          </div>
                        </div>
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${statusCfg.color}`}>
                          {statusCfg.label}
                        </span>
                      </div>

                      {/* Route */}
                      <div className="space-y-2 mb-5">
                        <div className="flex items-start gap-3 p-3 bg-bg-surface rounded-xl border border-border">
                          <Store className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                          <div>
                            <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Pickup</p>
                            <p className="font-semibold text-sm">{shop?.name || 'Campus Kitchen'}</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3 p-3 bg-bg-surface rounded-xl border border-border">
                          <MapPin className="w-4 h-4 text-warning mt-0.5 shrink-0" />
                          <div>
                            <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Drop-off</p>
                            <p className="font-semibold text-sm">{order?.delivery_address || 'Campus Area'}</p>
                          </div>
                        </div>
                      </div>

                      {/* Items summary */}
                      {order?.items?.length > 0 && (
                        <div className="text-xs text-text-secondary bg-bg-elevated px-3 py-2 rounded-lg border border-border mb-5">
                          <Package className="w-3.5 h-3.5 inline mr-1.5 text-text-muted" />
                          {order.items.map(i => `${i.quantity}x ${i.menu_item_name}`).join(', ')}
                        </div>
                      )}

                      {/* Action Buttons */}
                      {assignment.status === 'PENDING' ? (
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            onClick={() => handleDecline(assignment.id)}
                            disabled={updateStatus.isPending}
                            className="btn-ghost border-danger/30 text-danger hover:bg-danger/10 flex items-center justify-center gap-2"
                          >
                            <AlertTriangle className="w-4 h-4" /> Decline
                          </button>
                          <button
                            onClick={() => handleAccept(assignment.id)}
                            disabled={updateStatus.isPending}
                            className="btn-primary shadow-glow flex items-center justify-center gap-2"
                          >
                            <CheckCircle className="w-4 h-4" /> Accept
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => navigate(`/agent/delivery/${assignment.id}`)}
                          className="btn-primary w-full shadow-glow flex items-center justify-center gap-2"
                        >
                          View Active Delivery →
                        </button>
                      )}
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
